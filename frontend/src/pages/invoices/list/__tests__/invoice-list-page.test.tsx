import { describe, expect, it, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/render';
import { makeInvoice } from '@/test/fixtures';
import { seedInvoices } from '@/test/server';
import { tokenStorage } from '@/lib/token-storage';
import { InvoiceListPage } from '../invoice-list-page';

function ListHarness() {
  return (
    <Routes>
      <Route path="/invoices" element={<InvoiceListPage />} />
      <Route path="/invoices/new" element={<h1>Create Invoice</h1>} />
      <Route path="/invoices/:id" element={<h1>Invoice Detail</h1>} />
    </Routes>
  );
}

beforeEach(() => {
  tokenStorage.set('test-access-token');
});

describe('InvoiceListPage', () => {
  it('shows invoices returned by the server', async () => {
    seedInvoices([
      makeInvoice({
        invoiceNumber: 'IV-100',
        customer: {
          fullname: 'Alice',
          email: 'a@x.io',
          mobileNumber: null,
          address: null,
        },
      }),
      makeInvoice({
        invoiceNumber: 'IV-200',
        customer: {
          fullname: 'Bob',
          email: 'b@x.io',
          mobileNumber: null,
          address: null,
        },
      }),
    ]);

    renderWithProviders(<ListHarness />, { route: '/invoices' });

    expect(await screen.findByText('IV-100')).toBeInTheDocument();
    expect(screen.getByText('IV-200')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('filters invoices as the user searches by customer name', async () => {
    seedInvoices([
      makeInvoice({
        invoiceNumber: 'IV-100',
        customer: {
          fullname: 'Alice',
          email: 'a@x.io',
          mobileNumber: null,
          address: null,
        },
      }),
      makeInvoice({
        invoiceNumber: 'IV-200',
        customer: {
          fullname: 'Bob',
          email: 'b@x.io',
          mobileNumber: null,
          address: null,
        },
      }),
    ]);

    const { user } = renderWithProviders(<ListHarness />, {
      route: '/invoices',
    });
    await screen.findByText('IV-100');

    await user.type(screen.getByLabelText(/search/i), 'Alice');

    await waitFor(() =>
      expect(screen.queryByText('IV-200')).not.toBeInTheDocument(),
    );
    expect(screen.getByText('IV-100')).toBeInTheDocument();
  });

  it('filters invoices by status', async () => {
    seedInvoices([
      makeInvoice({ invoiceNumber: 'IV-DRAFT', status: 'Draft' }),
      makeInvoice({ invoiceNumber: 'IV-PAID', status: 'Paid' }),
    ]);

    const { user } = renderWithProviders(<ListHarness />, {
      route: '/invoices',
    });
    await screen.findByText('IV-DRAFT');

    await user.click(screen.getByLabelText(/status/i));
    await user.click(screen.getByRole('option', { name: 'Paid' }));

    await waitFor(() =>
      expect(screen.queryByText('IV-DRAFT')).not.toBeInTheDocument(),
    );
    expect(screen.getByText('IV-PAID')).toBeInTheDocument();
  });

  it('navigates to the create page when clicking New Invoice', async () => {
    seedInvoices([makeInvoice()]);
    const { user } = renderWithProviders(<ListHarness />, {
      route: '/invoices',
    });
    await screen.findByText('IV1001');

    await user.click(screen.getByRole('button', { name: /new invoice/i }));

    expect(
      await screen.findByRole('heading', { name: /create invoice/i }),
    ).toBeInTheDocument();
  });

  it('navigates to invoice detail when a row is clicked', async () => {
    seedInvoices([makeInvoice({ invoiceNumber: 'IV-CLICK' })]);
    const { user } = renderWithProviders(<ListHarness />, {
      route: '/invoices',
    });

    await user.click(await screen.findByText('IV-CLICK'));

    expect(
      await screen.findByRole('heading', { name: /invoice detail/i }),
    ).toBeInTheDocument();
  });

  it('shows an empty grid when there are no invoices', async () => {
    seedInvoices([]);
    renderWithProviders(<ListHarness />, { route: '/invoices' });

    expect(await screen.findByText(/no rows/i)).toBeInTheDocument();
  });

  it('paginates through the results with server-side pages', async () => {
    const many = Array.from({ length: 15 }, (_, index) =>
      makeInvoice({
        invoiceNumber: `IV-${String(index).padStart(3, '0')}`,
        invoiceDate: `2026-06-${String((index % 28) + 1).padStart(2, '0')}`,
      }),
    );
    seedInvoices(many);

    const { user } = renderWithProviders(<ListHarness />, {
      route: '/invoices',
    });

    expect(await screen.findByText(/1.*10 of 15/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next page/i }));

    await waitFor(() =>
      expect(screen.getByText(/11.*15 of 15/)).toBeInTheDocument(),
    );
  });
});
