import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '@/test/render';
import { TEST_CREDENTIALS } from '@/test/fixtures';
import { LoginPage } from '../login-page';

function LoginHarness() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/invoices" element={<h1>Invoices Home</h1>} />
    </Routes>
  );
}

describe('LoginPage', () => {
  it('lets a user sign in with valid credentials and lands on the invoice list', async () => {
    const { user } = renderWithProviders(<LoginHarness />, { route: '/login' });

    await user.type(screen.getByLabelText(/email/i), TEST_CREDENTIALS.email);
    await user.type(
      screen.getByLabelText(/password/i),
      TEST_CREDENTIALS.password,
    );
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(
      await screen.findByRole('heading', { name: /invoices home/i }),
    ).toBeInTheDocument();
  });

  it('shows an error message when credentials are rejected', async () => {
    const { user } = renderWithProviders(<LoginHarness />, { route: '/login' });

    await user.type(screen.getByLabelText(/email/i), TEST_CREDENTIALS.email);
    await user.type(screen.getByLabelText(/password/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(
      await screen.findByText(/invalid email or password/i),
    ).toBeInTheDocument();
  });

  it('validates required fields before calling the API', async () => {
    const { user } = renderWithProviders(<LoginHarness />, { route: '/login' });

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it('rejects an invalid email format', async () => {
    const { user } = renderWithProviders(<LoginHarness />, { route: '/login' });

    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    await user.type(screen.getByLabelText(/password/i), 'whatever');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() =>
      expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument(),
    );
  });
});
