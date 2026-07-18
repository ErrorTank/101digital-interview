import { calculateTotals } from './invoice-calculations';

describe('calculateTotals', () => {
  it('computes subtotal, tax, total and balance from quantity, rate, tax and discount', () => {
    const totals = calculateTotals({
      quantity: 2,
      rate: 1000,
      taxPercent: 10,
      discount: 20,
      totalPaid: 1451.34,
    });

    expect(totals).toEqual({
      invoiceSubTotal: 2000,
      totalTax: 200,
      totalDiscount: 20,
      totalAmount: 2180,
      totalPaid: 1451.34,
      balanceAmount: 728.66,
    });
  });

  it('defaults to zero tax and discount without altering the subtotal', () => {
    const totals = calculateTotals({
      quantity: 3,
      rate: 50,
      taxPercent: 0,
      discount: 0,
      totalPaid: 0,
    });

    expect(totals).toEqual({
      invoiceSubTotal: 150,
      totalTax: 0,
      totalDiscount: 0,
      totalAmount: 150,
      totalPaid: 0,
      balanceAmount: 150,
    });
  });

  it('rounds monetary results to two decimal places', () => {
    const totals = calculateTotals({
      quantity: 3,
      rate: 9.99,
      taxPercent: 7.5,
      discount: 1.005,
      totalPaid: 0,
    });

    expect(totals.invoiceSubTotal).toBe(29.97);
    expect(totals.totalTax).toBe(2.25);
    expect(totals.totalAmount).toBe(31.21);
  });
});
