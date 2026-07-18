import { InvoiceStatus } from '../../common/enums/invoice-status.enum';
import { deriveDisplayStatus } from './invoice-status';

describe('deriveDisplayStatus', () => {
  const today = new Date('2026-07-18T00:00:00.000Z');

  it('reports Overdue when an unpaid invoice is past its due date', () => {
    expect(
      deriveDisplayStatus(InvoiceStatus.Pending, '2026-07-01', today),
    ).toBe('Overdue');
  });

  it('keeps a Paid invoice as Paid even when the due date has passed', () => {
    expect(deriveDisplayStatus(InvoiceStatus.Paid, '2026-07-01', today)).toBe(
      InvoiceStatus.Paid,
    );
  });

  it('keeps the persisted status when the due date is today or in the future', () => {
    expect(
      deriveDisplayStatus(InvoiceStatus.Pending, '2026-07-18', today),
    ).toBe(InvoiceStatus.Pending);
    expect(deriveDisplayStatus(InvoiceStatus.Draft, '2026-07-31', today)).toBe(
      InvoiceStatus.Draft,
    );
  });
});
