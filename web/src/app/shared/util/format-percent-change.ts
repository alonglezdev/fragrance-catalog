const percentChangeFormat = new Intl.NumberFormat('es-MX', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 2,
});

/** A signed change in percent, as the API gives it (12.5 for 12.5 %), written with its sign: "+12.5 %" or "-3 %". */
export function formatPercentChange(percent: number): string {
  return percentChangeFormat.format(percent / 100);
}
