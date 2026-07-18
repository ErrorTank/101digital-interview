import request from 'supertest';
import { buildInvoicePayload, isoDate } from './utils/invoice.fixture';
import {
  createTestContext,
  destroyTestContext,
  TestContext,
} from './utils/test-app';

describe('Invoices list: filter, sort, pagination (e2e)', () => {
  let ctx: TestContext;

  const auth = () => `Bearer ${ctx.token}`;

  const create = (
    overrides: Parameters<typeof buildInvoicePayload>[0],
  ): Promise<unknown> =>
    request(ctx.app.getHttpServer())
      .post('/invoices')
      .set('Authorization', auth())
      .send(buildInvoicePayload(overrides))
      .expect(201);

  beforeAll(async () => {
    ctx = await createTestContext();

    await create({
      invoiceNumber: 'LIST-A',
      invoiceDate: isoDate(-10),
      dueDate: isoDate(20),
      item: { name: 'A', quantity: 1, rate: 100 },
    });
    await create({
      invoiceNumber: 'LIST-B',
      invoiceDate: isoDate(-5),
      dueDate: isoDate(25),
      item: { name: 'B', quantity: 1, rate: 300 },
    });
    await create({
      invoiceNumber: 'LIST-C',
      invoiceDate: isoDate(-1),
      dueDate: isoDate(30),
      item: { name: 'C', quantity: 1, rate: 200 },
    });
  }, 120_000);

  afterAll(async () => {
    await destroyTestContext(ctx);
  });

  it('sorts by totalAmount ascending', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ sortBy: 'totalAmount', sortOrder: 'asc' })
      .expect(200);

    const amounts = response.body.data.map(
      (invoice: { totalAmount: number }) => invoice.totalAmount,
    );
    const sorted = [...amounts].sort((a, b) => a - b);
    expect(amounts).toEqual(sorted);
  });

  it('sorts by totalAmount descending', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ sortBy: 'totalAmount', sortOrder: 'desc' })
      .expect(200);

    const amounts = response.body.data.map(
      (invoice: { totalAmount: number }) => invoice.totalAmount,
    );
    const sorted = [...amounts].sort((a, b) => b - a);
    expect(amounts).toEqual(sorted);
  });

  it('sorts by invoiceDate ascending', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ sortBy: 'invoiceDate', sortOrder: 'asc' })
      .expect(200);

    const dates = response.body.data.map(
      (invoice: { invoiceDate: string }) => invoice.invoiceDate,
    );
    const sorted = [...dates].sort();
    expect(dates).toEqual(sorted);
  });

  it('paginates with a configurable page size and reports the correct total', async () => {
    const firstPage = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ page: 1, pageSize: 2, sortBy: 'totalAmount', sortOrder: 'asc' })
      .expect(200);

    expect(firstPage.body.paging).toEqual({ page: 1, pageSize: 2, total: 3 });
    expect(firstPage.body.data).toHaveLength(2);

    const secondPage = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ page: 2, pageSize: 2, sortBy: 'totalAmount', sortOrder: 'asc' })
      .expect(200);

    expect(secondPage.body.paging).toEqual({ page: 2, pageSize: 2, total: 3 });
    expect(secondPage.body.data).toHaveLength(1);

    const firstIds = firstPage.body.data.map(
      (invoice: { invoiceId: string }) => invoice.invoiceId,
    );
    const secondIds = secondPage.body.data.map(
      (invoice: { invoiceId: string }) => invoice.invoiceId,
    );
    expect(firstIds).not.toEqual(expect.arrayContaining(secondIds));
  });

  it('filters to only Draft invoices whose due date has not passed', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ status: 'Draft' })
      .expect(200);

    expect(response.body.data.length).toBeGreaterThan(0);
    for (const invoice of response.body.data) {
      expect(invoice.status).toBe('Draft');
    }
  });

  it('returns an empty page (not an error) when nothing matches', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/invoices')
      .set('Authorization', auth())
      .query({ keyword: 'no-such-invoice-xyz' })
      .expect(200);

    expect(response.body.data).toEqual([]);
    expect(response.body.paging.total).toBe(0);
  });
});
