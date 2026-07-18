import { describe, expect, it, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/render';
import { tokenStorage } from '@/lib/token-storage';
import { GuestRoute } from '../guest-route';

function Harness() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<h1>Login Screen</h1>} />
      </Route>
      <Route path="/invoices" element={<h1>Invoices Home</h1>} />
    </Routes>
  );
}

beforeEach(() => {
  tokenStorage.clear();
});

describe('GuestRoute', () => {
  it('shows the login screen to an unauthenticated visitor', async () => {
    renderWithProviders(<Harness />, { route: '/login' });

    expect(
      await screen.findByRole('heading', { name: /login screen/i }),
    ).toBeInTheDocument();
  });

  it('redirects an already-authenticated user away from the login screen', async () => {
    tokenStorage.set('test-access-token');

    renderWithProviders(<Harness />, { route: '/login' });

    expect(
      await screen.findByRole('heading', { name: /invoices home/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /login screen/i }),
    ).not.toBeInTheDocument();
  });
});
