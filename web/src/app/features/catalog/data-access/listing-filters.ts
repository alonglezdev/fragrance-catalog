import { Params } from '@angular/router';
import { CatalogProductsQuery, CatalogSort, Gender } from '../../../core/api/api-models';
import {
  catalogFilterOnValue,
  catalogFilterParams,
  catalogGenderValues,
  catalogSearchParam,
} from '../../../core/navigation/catalog-links';

/** Genders a customer can filter by. */
export type GenderFilter = Exclude<Gender, 'Unspecified'>;

/** What the customer chose in the listing: search, filters, order and page. */
export interface ListingFilters {
  readonly search: string;
  readonly brandSlug: string | null;
  readonly gender: GenderFilter | null;
  readonly minPrice: number | null;
  readonly maxPrice: number | null;
  readonly isOnSaleOnly: boolean;
  readonly isGiftSetOnly: boolean;
  readonly sort: CatalogSort;
  readonly page: number;
}

/** Lowest and highest price the customer accepts; null means no limit on that side. */
export type PriceRange = Pick<ListingFilters, 'minPrice' | 'maxPrice'>;

/** Perfumes per page of the listing. */
export const listingPageSize = 24;

/** Names of the listing parameters in the address bar, in Spanish so a shared link reads well. */
export const listingParamNames = {
  search: catalogSearchParam,
  brand: catalogFilterParams.brand,
  gender: catalogFilterParams.gender,
  minPrice: catalogFilterParams.minPrice,
  maxPrice: catalogFilterParams.maxPrice,
  onSale: catalogFilterParams.onSale,
  giftSet: catalogFilterParams.giftSet,
  sort: 'orden',
  page: 'pagina',
} as const;

const urlValueByGender = catalogGenderValues;

const genderByUrlValue: Readonly<Record<string, GenderFilter>> = Object.fromEntries(
  Object.entries(urlValueByGender).map(([gender, urlValue]) => [urlValue, gender as GenderFilter]),
);

const sortByUrlValue: Readonly<Record<string, CatalogSort>> = {
  nombre: 'Name',
  'precio-asc': 'PriceAscending',
  'precio-desc': 'PriceDescending',
};

const urlValueBySort: Readonly<Record<CatalogSort, string>> = {
  Name: 'nombre',
  PriceAscending: 'precio-asc',
  PriceDescending: 'precio-desc',
};

const onSaleUrlValue = catalogFilterOnValue;
const giftSetUrlValue = catalogFilterOnValue;
const defaultSort: CatalogSort = 'Name';
const firstPage = 1;

/** Listing with nothing chosen: every perfume, by name, first page. */
export const emptyListingFilters: ListingFilters = {
  search: '',
  brandSlug: null,
  gender: null,
  minPrice: null,
  maxPrice: null,
  isOnSaleOnly: false,
  isGiftSetOnly: false,
  sort: defaultSort,
  page: firstPage,
};

/** Address value of a gender filter, for links such as "Dama" on the home page. */
export function genderUrlValue(gender: GenderFilter): string {
  return urlValueByGender[gender];
}

const textParam = (params: Params, name: string): string | null => {
  const value: unknown = params[name];
  const text = Array.isArray(value) ? value[0] : value;
  return typeof text === 'string' && text.trim() !== '' ? text.trim() : null;
};

const amountParam = (params: Params, name: string): number | null => {
  const text = textParam(params, name);
  const amount = text === null ? Number.NaN : Number(text);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
};

const pageParam = (params: Params): number => {
  const page = Number(textParam(params, listingParamNames.page));
  return Number.isInteger(page) && page >= firstPage ? page : firstPage;
};

const knownValue = <T>(lookup: Readonly<Record<string, T>>, key: string | null): T | null =>
  key !== null && Object.hasOwn(lookup, key) ? (lookup[key] ?? null) : null;

/** Reads the listing from the address bar. Values it does not understand are ignored, so an old link still works. */
export function filtersFromQueryParams(params: Params): ListingFilters {
  return {
    search: textParam(params, listingParamNames.search) ?? '',
    brandSlug: textParam(params, listingParamNames.brand),
    gender: knownValue(genderByUrlValue, textParam(params, listingParamNames.gender)),
    minPrice: amountParam(params, listingParamNames.minPrice),
    maxPrice: amountParam(params, listingParamNames.maxPrice),
    isOnSaleOnly: textParam(params, listingParamNames.onSale) === onSaleUrlValue,
    isGiftSetOnly: textParam(params, listingParamNames.giftSet) === giftSetUrlValue,
    sort: knownValue(sortByUrlValue, textParam(params, listingParamNames.sort)) ?? defaultSort,
    page: pageParam(params),
  };
}

/** Writes the listing to the address bar, leaving out every value that is the default. */
export function queryParamsFromFilters(filters: ListingFilters): Params {
  return {
    [listingParamNames.search]: filters.search || null,
    [listingParamNames.brand]: filters.brandSlug,
    [listingParamNames.gender]: filters.gender ? urlValueByGender[filters.gender] : null,
    [listingParamNames.minPrice]: filters.minPrice,
    [listingParamNames.maxPrice]: filters.maxPrice,
    [listingParamNames.onSale]: filters.isOnSaleOnly ? onSaleUrlValue : null,
    [listingParamNames.giftSet]: filters.isGiftSetOnly ? giftSetUrlValue : null,
    [listingParamNames.sort]: filters.sort === defaultSort ? null : urlValueBySort[filters.sort],
    [listingParamNames.page]: filters.page === firstPage ? null : filters.page,
  };
}

/**
 * Turns the listing into the query of the API, leaving out what the customer did not choose and a price range that
 * cannot match anything.
 */
export function apiQueryFromFilters(filters: ListingFilters): CatalogProductsQuery {
  const query: CatalogProductsQuery = {
    Sort: filters.sort,
    Page: filters.page,
    PageSize: listingPageSize,
  };
  const { minPrice, maxPrice } = hasInvertedPrices(filters) ? emptyListingFilters : filters;
  return {
    ...query,
    ...(filters.search ? { Search: filters.search } : {}),
    ...(filters.brandSlug ? { BrandSlug: filters.brandSlug } : {}),
    ...(filters.gender ? { Gender: filters.gender } : {}),
    ...(minPrice !== null ? { MinPrice: minPrice } : {}),
    ...(maxPrice !== null ? { MaxPrice: maxPrice } : {}),
    ...(filters.isOnSaleOnly ? { IsOnSaleOnly: true } : {}),
    ...(filters.isGiftSetOnly ? { IsGiftSetOnly: true } : {}),
  };
}

/** Applies a change to the listing. Any change other than the page sends the customer back to the first page. */
export function changeFilters(
  current: ListingFilters,
  change: Partial<ListingFilters>,
): ListingFilters {
  const isPageChangeOnly = Object.keys(change).every((key) => key === 'page');
  return {
    ...current,
    ...change,
    page: isPageChangeOnly ? (change.page ?? current.page) : firstPage,
  };
}

/** Whether the lowest price is above the highest one, which no perfume can match. */
export function hasInvertedPrices({ minPrice, maxPrice }: PriceRange): boolean {
  return minPrice !== null && maxPrice !== null && minPrice > maxPrice;
}

/** Removes every filter and returns to the first page; the search and the order stay. */
export function withoutFilters(filters: ListingFilters): ListingFilters {
  return { ...emptyListingFilters, search: filters.search, sort: filters.sort };
}

/** Whether any filter narrows the listing, so "Limpiar filtros" makes sense. The search is not one of them. */
export function hasActiveFilters(filters: ListingFilters): boolean {
  return (
    filters.brandSlug !== null ||
    filters.gender !== null ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.isOnSaleOnly ||
    filters.isGiftSetOnly
  );
}
