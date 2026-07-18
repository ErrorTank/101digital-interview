import type { Invoice } from '@/types';

export function makeInvoice(overrides: Partial<Invoice> = {}): Invoice {
  const quantity = 2;
  const rate = 1000;
  const subTotal = quantity * rate;
  return {
    invoiceId: overrides.invoiceId ?? crypto.randomUUID(),
    invoiceNumber: 'IV1001',
    invoiceReference: '#REF1',
    invoiceDate: '2026-06-01',
    dueDate: '2026-07-01',
    currency: 'AUD',
    currencySymbol: 'AU$',
    description: 'Test invoice',
    status: 'Draft',
    invoiceSubTotal: subTotal,
    totalTax: 200,
    totalDiscount: 0,
    totalAmount: 2200,
    totalPaid: 0,
    balanceAmount: 2200,
    customer: {
      fullname: 'Paul',
      email: 'paul@101digital.io',
      mobileNumber: '947717364111',
      address: 'Singapore',
    },
    items: [{ id: crypto.randomUUID(), name: 'Honda RC150', quantity, rate }],
    createdAt: '2026-06-01T12:00:00.000Z',
    createdBy: crypto.randomUUID(),
    ...overrides,
  };
}

export const TEST_CREDENTIALS = {
  email: 'reviewer@101digital.io',
  password: 'Password123!',
};
