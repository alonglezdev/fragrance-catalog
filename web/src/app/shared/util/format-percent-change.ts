const percentChangeFormat = new Intl.NumberFormat('es-MX', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 0,
});

/** A signed change in percent, as the API gives it (19.27 for 19.27 %), whole and with its sign: "+19%" or "-3%". */
export function formatPercentChange(percent: number): string {
  return percentChangeFormat.format(percent / 100);
}
