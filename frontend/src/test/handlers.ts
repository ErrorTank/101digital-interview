import { http, HttpResponse } from 'msw';
import type { CreateInvoicePayload, Invoice } from '@/types';
import { TEST_CREDENTIALS } from './fixtures';

const API = 'http://localhost:3000';
const VALID_TOKEN = 'test-access-token';

const USER = {
  id: '11111111-1111-1111-1111-111111111111',
  email: TEST_CREDENTIALS.email,
  name: 'Demo User',
};

interface Store {
  invoices: Invoice[];
}

export function createHandlers(store: Store) {
  function requireAuth(request: Request): boolean {
    return request.headers.get('Authorization') === `Bearer ${VALID_TOKEN}`;
  }

  return [
    http.post(`${API}/auth/login`, async ({ request }) => {
      const body = (await request.json()) as {
        email: string;
        password: string;
      };
      if (
        body.email === TEST_CREDENTIALS.email &&
        body.password === TEST_CREDENTIALS.password
      ) {
        return HttpResponse.json({
          accessToken: VALID_TOKEN,
          expiresIn: 3600,
          user: USER,
        });
      }
      return HttpResponse.json(
        {
          statusCode: 401,
          message: 'Invalid email or password',
          error: 'Unauthorized',
        },
        { status: 401 },
      );
    }),

    http.get(`${API}/auth/me`, ({ request }) => {
      if (!requireAuth(request)) {
        return HttpResponse.json(
          { statusCode: 401, message: 'Unauthorized', error: 'Unauthorized' },
          { status: 401 },
        );
      }
      return HttpResponse.json(USER);
    }),

    http.get(`${API}/invoices`, ({ request }) => {
      if (!requireAuth(request)) {
        return HttpResponse.json(
          { statusCode: 401, message: 'Unauthorized', error: 'Unauthorized' },
          { status: 401 },
        );
      }
      const url = new URL(request.url);
      const keyword = url.searchParams.get('keyword')?.toLowerCase();
      const status = url.searchParams.get('status');
      const sortBy = url.searchParams.get('sortBy') ?? 'invoiceDate';
      const sortOrder = url.searchParams.get('sortOrder') ?? 'desc';
      const page = Number(url.searchParams.get('page') ?? '1');
      const pageSize = Number(url.searchParams.get('pageSize') ?? '10');

      let result = [...store.invoices];
      if (keyword) {
        result = result.filter(
          (invoice) =>
            invoice.invoiceNumber.toLowerCase().includes(keyword) ||
            invoice.customer.fullname.toLowerCase().includes(keyword),
        );
      }
      if (status) {
        result = result.filter((invoice) => invoice.status === status);
      }
      result.sort((a, b) => {
        const left = a[sortBy as 'invoiceDate' | 'dueDate' | 'totalAmount'];
        const right = b[sortBy as 'invoiceDate' | 'dueDate' | 'totalAmount'];
        const compare = left > right ? 1 : left < right ? -1 : 0;
        return sortOrder === 'asc' ? compare : -compare;
      });

      const total = result.length;
      const start = (page - 1) * pageSize;
      const data = result.slice(start, start + pageSize);

      return HttpResponse.json({ data, paging: { page, pageSize, total } });
    }),

    http.get(`${API}/invoices/:id`, ({ request, params }) => {
      if (!requireAuth(request)) {
        return HttpResponse.json(
          { statusCode: 401, message: 'Unauthorized', error: 'Unauthorized' },
          { status: 401 },
        );
      }
      const invoice = store.invoices.find((i) => i.invoiceId === params.id);
      if (!invoice) {
        return HttpResponse.json(
          { statusCode: 404, message: 'Invoice not found', error: 'Not Found' },
          { status: 404 },
        );
      }
      return HttpResponse.json(invoice);
    }),

    http.post(`${API}/invoices`, async ({ request }) => {
      if (!requireAuth(request)) {
        return HttpResponse.json(
          { statusCode: 401, message: 'Unauthorized', error: 'Unauthorized' },
          { status: 401 },
        );
      }
      const payload = (await request.json()) as CreateInvoicePayload;
      if (
        store.invoices.some((i) => i.invoiceNumber === payload.invoiceNumber)
      ) {
        return HttpResponse.json(
          {
            statusCode: 409,
            message: 'Invoice number already exists',
            error: 'Conflict',
          },
          { status: 409 },
        );
      }
      const subTotal = payload.item.quantity * payload.item.rate;
      const tax = subTotal * ((payload.taxPercent ?? 10) / 100);
      const discount = payload.discount ?? 0;
      const total = subTotal + tax - discount;
      const created: Invoice = {
        invoiceId: crypto.randomUUID(),
        invoiceNumber: payload.invoiceNumber,
        invoiceReference: payload.invoiceReference ?? null,
        invoiceDate: payload.invoiceDate,
        dueDate: payload.dueDate,
        currency: payload.currency,
        currencySymbol: payload.currencySymbol ?? null,
        description: payload.description ?? null,
        status: 'Draft',
        invoiceSubTotal: subTotal,
        totalTax: tax,
        totalDiscount: discount,
        totalAmount: total,
        totalPaid: 0,
        balanceAmount: total,
        customer: {
          fullname: payload.customer.fullname,
          email: payload.customer.email,
          mobileNumber: payload.customer.mobileNumber ?? null,
          address: payload.customer.address ?? null,
        },
        items: [{ id: crypto.randomUUID(), ...payload.item }],
        createdAt: new Date().toISOString(),
        createdBy: USER.id,
      };
      store.invoices.unshift(created);
      return HttpResponse.json(created, { status: 201 });
    }),
  ];
}
