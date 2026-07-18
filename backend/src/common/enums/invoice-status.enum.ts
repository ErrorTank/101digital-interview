export enum InvoiceStatus {
  Draft = 'Draft',
  Pending = 'Pending',
  Paid = 'Paid',
}

export const DERIVED_OVERDUE_STATUS = 'Overdue' as const;

export type InvoiceDisplayStatus =
  InvoiceStatus | typeof DERIVED_OVERDUE_STATUS;
