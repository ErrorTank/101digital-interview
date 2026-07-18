import { apiClient } from '@/lib/api-client';
import type {
  CreateInvoicePayload,
  Invoice,
  ListInvoicesParams,
  PaginatedResponse,
} from '@/types';

export async function listInvoices(
  params: ListInvoicesParams,
): Promise<PaginatedResponse<Invoice>> {
  const { data } = await apiClient.get<PaginatedResponse<Invoice>>(
    '/invoices',
    { params },
  );
  return data;
}

export async function getInvoice(id: string): Promise<Invoice> {
  const { data } = await apiClient.get<Invoice>(`/invoices/${id}`);
  return data;
}

export async function createInvoice(
  payload: CreateInvoicePayload,
): Promise<Invoice> {
  const { data } = await apiClient.post<Invoice>('/invoices', payload);
  return data;
}
