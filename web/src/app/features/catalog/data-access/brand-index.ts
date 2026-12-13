import { CatalogBrand } from '../../../core/api/api-models';

/** Brands that start with the same letter, as one block of the brand index. */
export interface BrandInitialGroup {
  readonly initial: string;
  readonly brands: readonly CatalogBrand[];
}

/** Block for brands that start with a number or a sign, after the letters. */
export const otherInitial = '#';

const indexLocale = 'es-MX';
const letterPattern = /^\p{L}$/u;

const initialOf = (name: string): string => {
  const firstCharacter = name
    .trim()
    .charAt(0)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleUpperCase(indexLocale);
  return letterPattern.test(firstCharacter) ? firstCharacter : otherInitial;
};

const byName = (first: CatalogBrand, second: CatalogBrand): number =>
  first.name.localeCompare(second.name, indexLocale, { sensitivity: 'base' });

const byInitial = (first: BrandInitialGroup, second: BrandInitialGroup): number => {
  if (first.initial === otherInitial) {
    return 1;
  }
  if (second.initial === otherInitial) {
    return -1;
  }
  return first.initial.localeCompare(second.initial, indexLocale);
};

/**
 * Brands from A to Z, grouped by their first letter without accents, so "Émile" goes with the E. Brands that start with
 * a number or a sign go together at the end.
 */
export function groupBrandsByInitial(brands: readonly CatalogBrand[]): BrandInitialGroup[] {
  const groups = new Map<string, CatalogBrand[]>();
  for (const brand of [...brands].sort(byName)) {
    const initial = initialOf(brand.name);
    groups.set(initial, [...(groups.get(initial) ?? []), brand]);
  }
  return [...groups].map(([initial, members]) => ({ initial, brands: members })).sort(byInitial);
}
