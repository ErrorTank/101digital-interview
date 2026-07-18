import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type {
  InvoiceSortField,
  InvoiceStatus,
  ListInvoicesParams,
  SortOrder,
} from '@/types';

const DEFAULT_PAGE_SIZE = 10;
const SORT_FIELDS: InvoiceSortField[] = [
  'invoiceDate',
  'dueDate',
  'totalAmount',
];
const STATUSES: InvoiceStatus[] = ['Draft', 'Pending', 'Paid', 'Overdue'];

function parseSortField(value: string | null): InvoiceSortField {
  return SORT_FIELDS.includes(value as InvoiceSortField)
    ? (value as InvoiceSortField)
    : 'invoiceDate';
}

function parseStatus(value: string | null): InvoiceStatus | undefined {
  return STATUSES.includes(value as InvoiceStatus)
    ? (value as InvoiceStatus)
    : undefined;
}

export function useInvoiceListParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo<
    Required<
      Pick<ListInvoicesParams, 'page' | 'pageSize' | 'sortBy' | 'sortOrder'>
    > &
      ListInvoicesParams
  >(
    () => ({
      keyword: searchParams.get('keyword') || undefined,
      status: parseStatus(searchParams.get('status')),
      sortBy: parseSortField(searchParams.get('sortBy')),
      sortOrder:
        (searchParams.get('sortOrder') as SortOrder) === 'asc' ? 'asc' : 'desc',
      page: Number(searchParams.get('page')) || 1,
      pageSize: Number(searchParams.get('pageSize')) || DEFAULT_PAGE_SIZE,
    }),
    [searchParams],
  );

  const update = useCallback(
    (next: Partial<ListInvoicesParams>) => {
      setSearchParams((current) => {
        const merged = new URLSearchParams(current);
        Object.entries(next).forEach(([key, value]) => {
          if (value === undefined || value === '' || value === null) {
            merged.delete(key);
          } else {
            merged.set(key, String(value));
          }
        });
        if (!('page' in next)) {
          merged.set('page', '1');
        }
        return merged;
      });
    },
    [setSearchParams],
  );

  return { params, update };
}
