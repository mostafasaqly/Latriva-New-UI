const FORMAT = new Intl.NumberFormat('en', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** "5", "9.6" → "9.60" style money without the currency sign (Latin digits in both languages). */
export function formatAmount(value: number): string {
  return Number.isInteger(value) ? FORMAT.format(value) : value.toFixed(2);
}
