import { CreateInvoiceDto } from '../../src/invoices/dto/create-invoice.dto';

export function isoDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export function buildInvoicePayload(
  overrides: Partial<CreateInvoiceDto> = {},
): CreateInvoiceDto {
  return {
    invoiceNumber: `IV-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    invoiceDate: isoDate(0),
    dueDate: isoDate(30),
    currency: 'AUD',
    currencySymbol: 'AU$',
    description: 'Invoice issued to Kanglee',
    customer: {
      fullname: 'Paul',
      email: 'paul@101digital.io',
      mobileNumber: '947717364111',
      address: 'Singapore',
    },
    item: { name: 'Honda RC150', quantity: 2, rate: 1000 },
    taxPercent: 10,
    discount: 20,
    ...overrides,
  };
}
