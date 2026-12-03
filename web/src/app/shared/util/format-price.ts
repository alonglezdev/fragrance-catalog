const centsPerPeso = 100;

const wholePesos = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const pesosWithCents = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats an amount in Mexican pesos, with cents only when it has them: 1390 is $1,390 and 1197.9 is $1,197.90. */
export function formatPrice(amount: number): string {
  const amountInCents = Math.round(amount * centsPerPeso);
  const hasCents = amountInCents % centsPerPeso !== 0;
  const roundedAmount = amountInCents / centsPerPeso;
  return hasCents ? pesosWithCents.format(roundedAmount) : wholePesos.format(roundedAmount);
}
