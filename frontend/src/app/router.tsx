import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/layout/protected-route';
import { AppLayout } from '@/components/layout/app-layout';
import { LoginPage } from '@/pages/login/login-page';
import { InvoiceListPage } from '@/pages/invoices/list/invoice-list-page';
import { InvoiceDetailPage } from '@/pages/invoices/detail/invoice-detail-page';
import { CreateInvoicePage } from '@/pages/invoices/create/create-invoice-page';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/invoices" element={<InvoiceListPage />} />
          <Route path="/invoices/new" element={<CreateInvoicePage />} />
          <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/invoices" replace />} />
      <Route path="*" element={<Navigate to="/invoices" replace />} />
    </Routes>
  );
}
