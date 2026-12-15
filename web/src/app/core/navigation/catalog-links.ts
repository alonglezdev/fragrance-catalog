import { Gender } from '../api/api-models';

/** Address of the perfume listing. */
export const catalogListingPath = '/perfumes';

/** Query param of the listing that carries the search, shared by the header search box and the listing. */
export const catalogSearchParam = 'q';

/**
 * Query params of the listing that narrow it, in Spanish so a shared link reads well. They live here because the
 * header and the footer link to filtered listings too, and must write them exactly as the listing reads them.
 */
export const catalogFilterParams = {
  brand: 'marca',
  gender: 'genero',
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
