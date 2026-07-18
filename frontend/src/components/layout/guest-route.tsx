import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { getRedirectFrom } from '@/lib/redirect-location';
import { FullScreenLoader } from './full-screen-loader';

export function GuestRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <FullScreenLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to={getRedirectFrom(location)} replace />;
  }

  return <Outlet />;
}
