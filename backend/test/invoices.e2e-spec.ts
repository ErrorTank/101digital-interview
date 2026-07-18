import request from 'supertest';
import { buildInvoicePayload, isoDate } from './utils/invoice.fixture';
import {
  createTestContext,
  destroyTestContext,
  TestContext,
} from './utils/test-app';

describe('Invoices (e2e)', () => {
  let ctx: TestContext;

  const auth = () => `Bearer ${ctx.token}`;

  beforeAll(async () => {
    ctx = await createTestContext();
  }, 120_000);

  afterAll(async () => {
    await destroyTestContext(ctx);
  });

  it('creates an invoice as Draft with server-calculated totals and lists it', async () => {
    const payload = buildInvoicePayload({ invoiceNumber: 'IV-FLOW-001' });

    const created = await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(payload)
      .expect(201);

    expect(created.body).toMatchObject({
      invoiceNumber: 'IV-FLOW-001',
      status: 'Draft',
      invoiceSubTotal: 2000,
      totalTax: 200,
      totalDiscount: 20,
      totalAmount: 2180,
      balanceAmount: 2180,
    });

    const list = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ keyword: 'IV-FLOW-001' })
      .expect(200);

    expect(list.body.paging).toMatchObject({ page: 1, pageSize: 10 });
    expect(list.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ invoiceNumber: 'IV-FLOW-001' }),
      ]),
    );
  });

  it('applies default tax (10%) and discount (0) when omitted', async () => {
    const payload = buildInvoicePayload({ invoiceNumber: 'IV-DEFAULTS-001' });
    delete payload.taxPercent;
    delete payload.discount;

    const created = await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(payload)
      .expect(201);

    expect(created.body).toMatchObject({
      invoiceSubTotal: 2000,
      totalTax: 200,
      totalDiscount: 0,
      totalAmount: 2200,
    });
  });

  it('rejects creation when required fields are missing or invalid', async () => {
    const response = await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send({
        invoiceNumber: '',
        invoiceDate: isoDate(0),
        dueDate: isoDate(10),
        currency: 'AUD',
        customer: { fullname: '', email: 'not-an-email' },
        item: { name: '', quantity: 0, rate: -5 },
      })
      .expect(400);

    expect(response.body.statusCode).toBe(400);
    expect(response.body.error).toBe('Bad Request');
    expect(Array.isArray(response.body.message)).toBe(true);
  });

  it('rejects unknown fields in the payload', async () => {
    const payload = {
      ...buildInvoicePayload({ invoiceNumber: 'IV-UNKNOWN-001' }),
      hackerField: 'nope',
    };

    await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(payload)
      .expect(400);
  });

  it('rejects a duplicate invoice number with 409', async () => {
    const payload = buildInvoicePayload({ invoiceNumber: 'IV-DUP-001' });

    await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(payload)
      .expect(201);

    const conflict = await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(payload)
      .expect(409);

    expect(conflict.body.message).toContain('already exists');
  });

  it('rejects a due date before the invoice date with a structured 400', async () => {
    const payload = buildInvoicePayload({
      invoiceNumber: 'IV-DATE-001',
      invoiceDate: '2026-07-10',
      dueDate: '2026-07-01',
    });

    const response = await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(payload)
      .expect(400);

    expect(response.body.message).toEqual(
      expect.arrayContaining([
        expect.stringContaining('dueDate must be on or after invoiceDate'),
      ]),
    );
  });

  it('finds invoices by customer name, case-insensitively and partially', async () => {
    await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(
        buildInvoicePayload({
          invoiceNumber: 'IV-SEARCH-001',
          customer: {
            fullname: 'Alexandra Johnson',
            email: 'alex@example.com',
          },
        }),
      )
      .expect(201);

    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ keyword: 'alexand' })
      .expect(200);

    expect(response.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ invoiceNumber: 'IV-SEARCH-001' }),
      ]),
    );
  });

  it('finds invoices by partial invoice number', async () => {
    await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(buildInvoicePayload({ invoiceNumber: 'IV-NUMSEARCH-9988' }))
      .expect(201);

    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ keyword: 'NUMSEARCH-99' })
      .expect(200);

    expect(response.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ invoiceNumber: 'IV-NUMSEARCH-9988' }),
      ]),
    );
  });

  it('returns the full detail of an invoice by id', async () => {
    const created = await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(buildInvoicePayload({ invoiceNumber: 'IV-DETAIL-001' }))
      .expect(201);

    const response = await request(ctx.app.getHttpServer())
      .get(`/invoices/${created.body.invoiceId}`)
      .set('Authorization', auth())
      .expect(200);

    expect(response.body).toMatchObject({
      invoiceId: created.body.invoiceId,
      invoiceNumber: 'IV-DETAIL-001',
      customer: { fullname: 'Paul', email: 'paul@101digital.io' },
    });
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toMatchObject({
      name: 'Honda RC150',
      quantity: 2,
      rate: 1000,
    });
  });

  it('rejects a malformed invoice id with 400', async () => {
    await request(ctx.app.getHttpServer())
      .get('/invoices/not-a-uuid')
      .set('Authorization', auth())
      .expect(400);
  });

  it('derives Overdue for an unpaid invoice whose due date has passed', async () => {
    await request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(
        buildInvoicePayload({
          invoiceNumber: 'IV-OVERDUE-001',
          invoiceDate: '2020-01-01',
          dueDate: '2020-02-01',
        }),
      )
      .expect(201);

    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ status: 'Overdue', keyword: 'IV-OVERDUE-001' })
      .expect(200);

    expect(response.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          invoiceNumber: 'IV-OVERDUE-001',
          status: 'Overdue',
        }),
      ]),
    );
  });

  it('returns 404 for an unknown invoice id', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/invoices/00000000-0000-0000-0000-000000000000')
      .set('Authorization', auth())
      .expect(404);

    expect(response.body.message).toBe('Invoice not found');
  });
});
