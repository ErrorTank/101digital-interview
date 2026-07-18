import type { Location } from 'react-router-dom';

export const DEFAULT_AUTHENTICATED_ROUTE = '/invoices';

export function getRedirectFrom(location: Location): string {
  return (
    (location.state as { from?: string } | null)?.from ??
    DEFAULT_AUTHENTICATED_ROUTE
  );
}
