import {
  DERIVED_OVERDUE_STATUS,
  InvoiceDisplayStatus,
  InvoiceStatus,
} from '../../common/enums/invoice-status.enum';

export function deriveDisplayStatus(
  status: InvoiceStatus,
  dueDate: string,
  today: Date = new Date(),
): InvoiceDisplayStatus {
  if (status === InvoiceStatus.Paid) {
    return status;
  }

  const todayIso = today.toISOString().slice(0, 10);

  if (dueDate < todayIso) {
    return DERIVED_OVERDUE_STATUS;
  }

  return status;
}
