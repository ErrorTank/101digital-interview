export interface TotalsInput {
  quantity: number;
  rate: number;
  taxPercent: number;
  discount: number;
  totalPaid: number;
}

export interface InvoiceTotals {
  invoiceSubTotal: number;
  totalTax: number;
  totalDiscount: number;
  totalAmount: number;
  totalPaid: number;
  balanceAmount: number;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateTotals(input: TotalsInput): InvoiceTotals {
  const invoiceSubTotal = round2(input.quantity * input.rate);
  const totalTax = round2(invoiceSubTotal * (input.taxPercent / 100));
  const totalDiscount = round2(input.discount);
  const totalAmount = round2(invoiceSubTotal + totalTax - totalDiscount);
  const totalPaid = round2(input.totalPaid);
  const balanceAmount = round2(totalAmount - totalPaid);

  return {
    invoiceSubTotal,
    totalTax,
    totalDiscount,
    totalAmount,
    totalPaid,
    balanceAmount,
  };
}
