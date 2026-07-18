import Chip from '@mui/material/Chip';
import type { InvoiceStatus } from '@/types';

const STATUS_COLORS: Record<
  InvoiceStatus,
  'default' | 'warning' | 'success' | 'error'
> = {
  Draft: 'default',
  Pending: 'warning',
  Paid: 'success',
  Overdue: 'error',
};

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <Chip
      label={status}
      color={STATUS_COLORS[status]}
      size="small"
      variant="filled"
    />
  );
}
