import { InvoiceStatus } from '../../common/enums/invoice-status.enum';
import { calculateTotals } from '../../invoices/domain/invoice-calculations';
import { Invoice } from '../../invoices/entities/invoice.entity';
import { InvoiceItem } from '../../invoices/entities/invoice-item.entity';

interface SeedItem {
  name: string;
  quantity: number;
  rate: number;
}

interface SeedInvoiceInput {
  invoiceNumber: string;
  invoiceReference?: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  currencySymbol: string;
  description?: string;
  status: InvoiceStatus;
  customer: {
    fullname: string;
    email: string;
    mobileNumber?: string;
    address?: string;
  };
  item: SeedItem;
  taxPercent: number;
  discount: number;
  totalPaid: number;
}

const CURRENCIES: Array<{ code: string; symbol: string }> = [
  { code: 'AUD', symbol: 'AU$' },
  { code: 'USD', symbol: 'US$' },
  { code: 'GBP', symbol: '£' },
  { code: 'SGD', symbol: 'S$' },
];

const CUSTOMERS = [
  { fullname: 'Paul', email: 'paul@101digital.io', address: 'Singapore' },
  {
    fullname: 'Alexandra Johnson',
    email: 'alex.johnson@example.com',
    address: 'Sydney',
  },
  {
    fullname: 'Marcus Chen',
    email: 'marcus.chen@example.com',
    address: 'Hong Kong',
  },
  {
    fullname: 'Priya Nair',
    email: 'priya.nair@example.com',
    address: 'Bangalore',
  },
  {
    fullname: 'Liam O\u2019Brien',
    email: 'liam.obrien@example.com',
    address: 'Dublin',
  },
  {
    fullname: 'Sofia Rossi',
    email: 'sofia.rossi@example.com',
    address: 'Milan',
  },
  {
    fullname: 'Kenji Tanaka',
    email: 'kenji.tanaka@example.com',
    address: 'Tokyo',
  },
  {
    fullname: 'Amara Okafor',
    email: 'amara.okafor@example.com',
    address: 'Lagos',
  },
];

const PRODUCTS: SeedItem[] = [
  { name: 'Honda RC150', quantity: 2, rate: 1000 },
  { name: 'Design Retainer', quantity: 1, rate: 3500 },
  { name: 'Consulting Hours', quantity: 12, rate: 180 },
  { name: 'Cloud Subscription', quantity: 6, rate: 249.99 },
  { name: 'Hardware Bundle', quantity: 3, rate: 799.5 },
  { name: 'Support Package', quantity: 1, rate: 1250 },
];

const STATUSES = [
  InvoiceStatus.Draft,
  InvoiceStatus.Pending,
  InvoiceStatus.Paid,
];

function daysFromNow(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function pick<T>(items: T[], index: number): T {
  return items[index % items.length];
}

const APPENDIX_A: SeedInvoiceInput = {
  invoiceNumber: 'IV1780488206995',
  invoiceReference: '#5721662',
  invoiceDate: '2026-06-03',
  dueDate: '2026-07-03',
  currency: 'AUD',
  currencySymbol: 'AU$',
  description: 'Invoice is issued to Kanglee',
  status: InvoiceStatus.Pending,
  customer: {
    fullname: 'Paul',
    email: 'paul@101digital.io',
    mobileNumber: '947717364111',
    address: 'Singapore',
  },
  item: { name: 'Honda RC150', quantity: 2, rate: 1000 },
  taxPercent: 10,
  discount: 20,
  totalPaid: 1451.34,
};

function buildGeneratedInputs(count: number): SeedInvoiceInput[] {
  return Array.from({ length: count }, (_, index) => {
    const currency = pick(CURRENCIES, index);
    const customer = pick(CUSTOMERS, index);
    const product = pick(PRODUCTS, index);
    const status = pick(STATUSES, index);
    const invoiceOffset = -90 + index * 4;
    const dueOffset = invoiceOffset + (index % 5) * 10;
    const subTotal = product.quantity * product.rate;

    return {
      invoiceNumber: `IV-2026-${String(index + 1).padStart(4, '0')}`,
      invoiceReference: `#REF-${1000 + index}`,
      invoiceDate: daysFromNow(invoiceOffset),
      dueDate: daysFromNow(dueOffset),
      currency: currency.code,
      currencySymbol: currency.symbol,
      description: `Invoice for ${customer.fullname}`,
      status,
      customer: {
        fullname: customer.fullname,
        email: customer.email,
        mobileNumber: `+61${400000000 + index}`,
        address: customer.address,
      },
      item: product,
      taxPercent: index % 3 === 0 ? 10 : index % 3 === 1 ? 7 : 0,
      discount: index % 4 === 0 ? 0 : (index % 4) * 15,
      totalPaid:
        status === InvoiceStatus.Paid
          ? subTotal
          : index % 3 === 0
            ? Math.round(subTotal * 0.4 * 100) / 100
            : 0,
    };
  });
}

export function buildSeedInvoices(createdBy: string, count = 34): Invoice[] {
  const inputs = [APPENDIX_A, ...buildGeneratedInputs(count)];

  return inputs.map((input) => {
    const totals = calculateTotals({
      quantity: input.item.quantity,
      rate: input.item.rate,
      taxPercent: input.taxPercent,
      discount: input.discount,
      totalPaid: input.totalPaid,
    });

    const item = new InvoiceItem();
    item.name = input.item.name;
    item.quantity = input.item.quantity;
    item.rate = input.item.rate;

    const invoice = new Invoice();
    Object.assign(invoice, {
      invoiceNumber: input.invoiceNumber,
      invoiceReference: input.invoiceReference ?? null,
      invoiceDate: input.invoiceDate,
      dueDate: input.dueDate,
      currency: input.currency,
      currencySymbol: input.currencySymbol,
      description: input.description ?? null,
      status: input.status,
      ...totals,
      customerFullname: input.customer.fullname,
      customerEmail: input.customer.email,
      customerMobileNumber: input.customer.mobileNumber ?? null,
      customerAddress: input.customer.address ?? null,
      items: [item],
      createdBy,
    });

    return invoice;
  });
}
