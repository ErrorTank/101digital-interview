import type { ParamValue } from '@/hooks/use-search-params-state';
import type { InvoiceSortField, InvoiceStatus, SortOrder } from '@/types';

export const DEFAULT_PAGE_SIZE = 10;

export const INVOICE_STATUSES: InvoiceStatus[] = [
  'Draft',
  'Pending',
  'Paid',
  'Overdue',
];

const SORT_FIELDS: InvoiceSortField[] = [
  'invoiceDate',
  'dueDate',
  'totalAmount',
];

function parseSortField(value: string | null): InvoiceSortField {
  return SORT_FIELDS.includes(value as InvoiceSortField)
    ? (value as InvoiceSortField)
    : 'invoiceDate';
}

function parseStatus(value: string | null): InvoiceStatus | undefined {
  return INVOICE_STATUSES.includes(value as InvoiceStatus)
    ? (value as InvoiceStatus)
    : undefined;
}

export interface InvoiceListState {
  keyword?: string;
  status?: InvoiceStatus;
  sortBy?: InvoiceSortField;
  sortOrder?: SortOrder;
  page: number;
  pageSize: number;
  [key: string]: ParamValue;
}

export function parseInvoiceListParams(
  params: URLSearchParams,
): InvoiceListState {
  return {
    keyword: params.get('keyword') || undefined,
    status: parseStatus(params.get('status')),
    sortBy: parseSortField(params.get('sortBy')),
    sortOrder:
      (params.get('sortOrder') as SortOrder) === 'asc' ? 'asc' : 'desc',
    page: Number(params.get('page')) || 1,
    pageSize: Number(params.get('pageSize')) || DEFAULT_PAGE_SIZE,
  };
}
