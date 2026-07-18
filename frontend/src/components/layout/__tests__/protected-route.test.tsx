import { describe, expect, it, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/render';
import { tokenStorage } from '@/lib/token-storage';
import { ProtectedRoute } from '../protected-route';

function Harness() {
  return (
    <Routes>
      <Route path="/login" element={<h1>Login Screen</h1>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/invoices" element={<h1>Protected Invoices</h1>} />
      </Route>
    </Routes>
  );
}

beforeEach(() => {
  tokenStorage.clear();
});

describe('ProtectedRoute', () => {
  it('redirects an unauthenticated user to the login screen', async () => {
    renderWithProviders(<Harness />, { route: '/invoices' });

    expect(
      await screen.findByRole('heading', { name: /login screen/i }),
    ).toBeInTheDocument();
  });

  it('renders the protected content for an authenticated user', async () => {
    tokenStorage.set('test-access-token');

    renderWithProviders(<Harness />, { route: '/invoices' });

    expect(
      await screen.findByRole('heading', { name: /protected invoices/i }),
    ).toBeInTheDocument();
  });
});
