import { describe, expect, it } from 'vitest';
import { formatDate, formatMoney } from '../format';

describe('formatMoney', () => {
  it('formats an amount with its currency', () => {
    expect(formatMoney(2200, 'USD')).toBe('$2,200.00');
  });

  it('falls back gracefully for an invalid currency code', () => {
    expect(formatMoney(10, 'US')).toBe('US 10.00');
  });
});

describe('formatDate', () => {
  it('formats an ISO date into a readable form', () => {
    expect(formatDate('2026-06-03')).toBe('03 Jun 2026');
  });

  it('returns the original value for an invalid date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});
