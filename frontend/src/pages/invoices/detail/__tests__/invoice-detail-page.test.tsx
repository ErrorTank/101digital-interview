import { describe, expect, it, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/render';
import { makeInvoice } from '@/test/fixtures';
import { seedInvoices } from '@/test/server';
import { tokenStorage } from '@/lib/token-storage';
import { InvoiceDetailPage } from '../invoice-detail-page';

function DetailHarness() {
  return (
    <Routes>
      <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
      <Route path="/invoices" element={<h1>Invoices Home</h1>} />
    </Routes>
  );
}

beforeEach(() => {
  tokenStorage.set('test-access-token');
});

describe('InvoiceDetailPage', () => {
  it('shows the full invoice information for the selected invoice', async () => {
    const invoice = makeInvoice({
      invoiceId: 'abc-123',
      invoiceNumber: 'IV-DETAIL',
      status: 'Pending',
    });
    seedInvoices([invoice]);

    renderWithProviders(<DetailHarness />, { route: '/invoices/abc-123' });

    expect(
      await screen.findByRole('heading', { name: 'IV-DETAIL' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Paul')).toBeInTheDocument();
    expect(screen.getByText('paul@101digital.io')).toBeInTheDocument();
    expect(
      screen.getByText('Honda RC150', { exact: false }),
    ).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText(/balance due/i)).toBeInTheDocument();
  });

  it('shows an error when the invoice does not exist', async () => {
    seedInvoices([]);
    renderWithProviders(<DetailHarness />, { route: '/invoices/missing' });

    expect(await screen.findByText(/invoice not found/i)).toBeInTheDocument();
  });

  it('navigates back to the list', async () => {
    seedInvoices([makeInvoice({ invoiceId: 'abc-123' })]);
    const { user } = renderWithProviders(<DetailHarness />, {
      route: '/invoices/abc-123',
    });
    await screen.findByRole('heading', { name: 'IV1001' });

    await user.click(screen.getByRole('button', { name: /back to invoices/i }));

    expect(
      await screen.findByRole('heading', { name: /invoices home/i }),
    ).toBeInTheDocument();
  });
});
