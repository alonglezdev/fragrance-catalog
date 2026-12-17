const countFormat = new Intl.NumberFormat('es-MX');

/** A count with the noun that agrees with it: "1 error", "3 errores", "1,250 perfumes". */
export function countText(count: number, singular: string, plural: string): string {
  return `${countFormat.format(count)} ${count === 1 ? singular : plural}`;
}

/** A whole number in the format of Mexico, with thousands separated by commas. */
export function formatCount(count: number): string {
  return countFormat.format(count);
}
