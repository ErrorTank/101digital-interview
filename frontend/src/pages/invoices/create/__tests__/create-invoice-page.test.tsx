import { describe, expect, it, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/render';
import { makeInvoice } from '@/test/fixtures';
import { seedInvoices } from '@/test/server';
import { tokenStorage } from '@/lib/token-storage';
import { CreateInvoicePage } from '../create-invoice-page';

function CreateHarness() {
  return (
    <Routes>
      <Route path="/invoices/new" element={<CreateInvoicePage />} />
      <Route path="/invoices" element={<h1>Invoices Home</h1>} />
    </Routes>
  );
}

async function fillValidForm(
  user: ReturnType<typeof renderWithProviders>['user'],
) {
  await user.type(screen.getByLabelText(/invoice number/i), 'IV-NEW-1');
  await user.type(screen.getByLabelText(/^invoice date/i), '2026-06-01');
  await user.type(screen.getByLabelText(/^due date/i), '2026-07-01');
  await user.type(screen.getByLabelText(/customer name/i), 'Jane Doe');
  await user.type(screen.getByLabelText(/customer email/i), 'jane@example.com');
  await user.type(screen.getByLabelText(/item name/i), 'Consulting');
  await user.clear(screen.getByLabelText(/quantity/i));
  await user.type(screen.getByLabelText(/quantity/i), '3');
  await user.clear(screen.getByLabelText(/rate/i));
  await user.type(screen.getByLabelText(/rate/i), '500');
}

beforeEach(() => {
  tokenStorage.set('test-access-token');
});

describe('CreateInvoicePage', () => {
  it('creates an invoice and redirects to the list on success', async () => {
    seedInvoices([]);
    const { user } = renderWithProviders(<CreateHarness />, {
      route: '/invoices/new',
    });

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /create invoice/i }));

    expect(
      await screen.findByRole('heading', { name: /invoices home/i }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/invoice created successfully/i),
    ).toBeInTheDocument();
  });

  it('blocks submission and shows validation errors for empty required fields', async () => {
    seedInvoices([]);
    const { user } = renderWithProviders(<CreateHarness />, {
      route: '/invoices/new',
    });

    await user.click(screen.getByRole('button', { name: /create invoice/i }));

    expect(
      await screen.findByText(/invoice number is required/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/customer name is required/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /invoices home/i }),
    ).toBeNull();
  });

  it('rejects a due date earlier than the invoice date', async () => {
    seedInvoices([]);
    const { user } = renderWithProviders(<CreateHarness />, {
      route: '/invoices/new',
    });

    await fillValidForm(user);
    await user.clear(screen.getByLabelText(/^due date/i));
    await user.type(screen.getByLabelText(/^due date/i), '2026-05-01');
    await user.click(screen.getByRole('button', { name: /create invoice/i }));

    expect(
      await screen.findByText(/due date must be on or after invoice date/i),
    ).toBeInTheDocument();
  });

  it('surfaces a duplicate invoice number error from the server', async () => {
    seedInvoices([makeInvoice({ invoiceNumber: 'IV-NEW-1' })]);
    const { user } = renderWithProviders(<CreateHarness />, {
      route: '/invoices/new',
    });

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /create invoice/i }));

    expect(
      await screen.findByText(/invoice number already exists/i),
    ).toBeInTheDocument();
  });

  it('cancels back to the list without creating', async () => {
    seedInvoices([]);
    const { user } = renderWithProviders(<CreateHarness />, {
      route: '/invoices/new',
    });

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: /invoices home/i }),
      ).toBeInTheDocument(),
    );
  });
});
