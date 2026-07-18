export type InvoiceStatus = 'Draft' | 'Pending' | 'Paid' | 'Overdue';

export type PersistedInvoiceStatus = Exclude<InvoiceStatus, 'Overdue'>;

export type SortOrder = 'asc' | 'desc';

export type InvoiceSortField = 'invoiceDate' | 'dueDate' | 'totalAmount';

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  rate: number;
}

export interface InvoiceCustomer {
  fullname: string;
  email: string;
  mobileNumber: string | null;
  address: string | null;
}

export interface Invoice {
  invoiceId: string;
  invoiceNumber: string;
  invoiceReference: string | null;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  currencySymbol: string | null;
  description: string | null;
  status: InvoiceStatus;
  invoiceSubTotal: number;
  totalTax: number;
  totalDiscount: number;
  totalAmount: number;
  totalPaid: number;
  balanceAmount: number;
  customer: InvoiceCustomer;
  items: InvoiceItem[];
  createdAt: string;
  createdBy: string;
}

export interface ListInvoicesParams {
  keyword?: string;
  status?: InvoiceStatus;
  fromDate?: string;
  toDate?: string;
  sortBy?: InvoiceSortField;
  sortOrder?: SortOrder;
  page?: number;
  pageSize?: number;
}

export interface CreateInvoicePayload {
  invoiceNumber: string;
  invoiceReference?: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  currencySymbol?: string;
  description?: string;
  customer: {
    fullname: string;
    email: string;
    mobileNumber?: string;
    address?: string;
  };
  item: {
    name: string;
    quantity: number;
    rate: number;
  };
  taxPercent?: number;
  discount?: number;
}
