import { Params } from '@angular/router';
import { Gender } from '../api/api-models';

/** Address of the perfume listing. */
export const catalogListingPath = '/perfumes';

/** Address of the page with every brand, from A to Z. */
export const catalogBrandsPath = '/marcas';

/** Query param of the listing that carries the search, shared by the header search box and the listing. */
export const catalogSearchParam = 'q';

/**
 * Query params of the listing that narrow it, in Spanish so a shared link reads well. They live here because the
 * header and the footer link to filtered listings too, and must write them exactly as the listing reads them.
 */
export const catalogFilterParams = {
  brand: 'marca',
  gender: 'genero',
  minPrice: 'precio-min',
  maxPrice: 'precio-max',
  onSale: 'oferta',
  giftSet: 'estuche',
} as const;

/** Value of a yes-or-no filter of the listing when it is on, as in "oferta=si". */
export const catalogFilterOnValue = 'si';

/** Address value of each gender a customer can filter by, as in "genero=dama". */
export const catalogGenderValues: Readonly<Record<Exclude<Gender, 'Unspecified'>, string>> = {
  Women: 'dama',
  Men: 'caballero',
  Unisex: 'unisex',
};

const narrowingParamNames: readonly string[] = [
  catalogSearchParam,
  ...Object.values(catalogFilterParams),
];

/**
 * Whether the listing address narrows the perfumes by exactly these params and nothing else, such as "genero=dama"
 * alone. The order and the page do not narrow the listing, so they do not count.
 */
export function narrowsOnlyBy(expected: Params, current: Params): boolean {
  const currentNarrowing = narrowingParamNames.filter((name) => current[name] !== undefined);
  const expectedNames = Object.keys(expected);
  return (
    currentNarrowing.length === expectedNames.length &&
    expectedNames.every((name) => String(current[name]) === String(expected[name]))
  );
}
