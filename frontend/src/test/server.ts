import { setupServer } from 'msw/node';
import type { Invoice } from '@/types';
import { createHandlers } from './handlers';

export const store: { invoices: Invoice[] } = { invoices: [] };

export function seedInvoices(invoices: Invoice[]) {
  store.invoices = invoices;
}

export const server = setupServer(...createHandlers(store));
