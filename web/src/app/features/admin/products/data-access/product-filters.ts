import { Params } from '@angular/router';
import { AdminProduct, Gender } from '../../../../core/api/api-models';
import {
  catalogFilterOnValue,
  catalogGenderValues,
} from '../../../../core/navigation/catalog-links';
import {
  productSearchParam,
  productStateParam,
  productsWithLossValue,
} from '../../../../core/navigation/admin-links';
import { searchableText } from '../../../../shared/util/searchable-text';

/** Which perfumes to list by their state: hidden, featured, priced by an exception, or sold below their cost. */
export type ProductStateFilter = '' | 'hidden' | 'featured' | 'exception' | 'loss';

/** What narrows the product list of the panel. */
export interface ProductFilters {
  /** Text to find in the name or the brand, ignoring case and accents. */
  readonly search: string;
  /** Only this brand, or an empty string for all. */
  readonly brandName: string;
  /** Only this audience, or an empty string for all. */
  readonly gender: Gender | '';
  /** Only hidden, featured, exception-priced or loss-making products, or an empty string for all. */
  readonly state: ProductStateFilter;
  /** Only products earning less than the minimum. */
  readonly isLowProfitOnly: boolean;
  /** Whether products that left the supplier catalog are listed too. */
  readonly includeDiscontinued: boolean;
}

/** Products per page of the list on screen. */
export const productsPageSize = 20;

/** The list with nothing filtered out but discontinued products. */
export const emptyProductFilters: ProductFilters = {
  search: '',
  brandName: '',
  gender: '',
  state: '',
  isLowProfitOnly: false,
  includeDiscontinued: false,
};

const matchesSearch = (product: AdminProduct, search: string): boolean =>
  search === '' || searchableText(`${product.brandName} ${product.name}`).includes(search);

const matchesState = (product: AdminProduct, state: ProductStateFilter): boolean => {
  switch (state) {
    case 'hidden':
      return product.isHidden;
    case 'featured':
      return product.isFeatured;
    case 'exception':
      return product.appliedRuleType === 'ProductRule' || product.appliedRuleType === 'BrandRule';
    case 'loss':
      return product.profit < 0;
    default:
      return true;
  }
};

/** The products that pass every filter, in the order the API gave them. */
export function filterProducts(
  products: readonly AdminProduct[],
  filters: ProductFilters,
): AdminProduct[] {
  const search = searchableText(filters.search);
  return products.filter(
    (product) =>
      matchesSearch(product, search) &&
      (filters.brandName === '' || product.brandName === filters.brandName) &&
      (filters.gender === '' || product.gender === filters.gender) &&
      matchesState(product, filters.state) &&
      (!filters.isLowProfitOnly || product.isLowProfit) &&
      (filters.includeDiscontinued || !product.isDiscontinued),
  );
}

/** Brand names of the products, without repeats and in alphabetical order. */
export function brandNamesOf(products: readonly AdminProduct[]): string[] {
  return [...new Set(products.map((product) => product.brandName))].sort((first, second) =>
    first.localeCompare(second, 'es-MX'),
  );
}

/** The filters and the page of the list, as the address bar keeps them. */
export interface ProductListState {
  /** Filters in use. */
  readonly filters: ProductFilters;
  /** Page on screen, starting at 1. */
  readonly page: number;
}

/** Names of the list parameters in the address bar, in Spanish like those of the public catalog. */
export const productListParamNames = {
  search: productSearchParam,
  brand: 'marca',
  gender: 'genero',
  state: productStateParam,
  lowProfit: 'ganancia',
  discontinued: 'descontinuados',
  page: 'pagina',
} as const;

const lowProfitUrlValue = 'baja';

const urlValueByState: Readonly<Record<Exclude<ProductStateFilter, ''>, string>> = {
  hidden: 'ocultos',
  featured: 'destacados',
  exception: 'con-excepcion',
  loss: productsWithLossValue,
};

const stateByUrlValue: Readonly<Record<string, ProductStateFilter>> = Object.fromEntries(
  Object.entries(urlValueByState).map(([state, urlValue]) => [
    urlValue,
    state as ProductStateFilter,
  ]),
);
const firstPage = 1;

const genderByUrlValue: Readonly<Record<string, Gender>> = Object.fromEntries(
  Object.entries(catalogGenderValues).map(([gender, urlValue]) => [urlValue, gender as Gender]),
);

const textParam = (params: Params, name: string): string => {
  const value: unknown = params[name];
  const text: unknown = Array.isArray(value) ? value[0] : value;
  return typeof text === 'string' ? text : '';
};

const pageParam = (params: Params): number => {
  const page = Number(textParam(params, productListParamNames.page));
  return Number.isInteger(page) && page > firstPage ? page : firstPage;
};

const genderUrlValue = (gender: Gender | ''): string | null =>
  gender === '' || gender === 'Unspecified' ? null : catalogGenderValues[gender];

/** Reads the filters and the page from the address bar; unknown values count as not filtering. */
export function productListFromQueryParams(params: Params): ProductListState {
  return {
    filters: {
      search: textParam(params, productListParamNames.search),
      brandName: textParam(params, productListParamNames.brand),
      gender: genderByUrlValue[textParam(params, productListParamNames.gender)] ?? '',
      state: stateByUrlValue[textParam(params, productListParamNames.state)] ?? '',
      isLowProfitOnly: textParam(params, productListParamNames.lowProfit) === lowProfitUrlValue,
      includeDiscontinued:
        textParam(params, productListParamNames.discontinued) === catalogFilterOnValue,
    },
    page: pageParam(params),
  };
}

/** Writes the filters and the page to the address bar, leaving out every value that does not filter. */
export function queryParamsFromProductList(state: ProductListState): Params {
  const { filters, page } = state;
  return {
    [productListParamNames.search]: filters.search || null,
    [productListParamNames.brand]: filters.brandName || null,
    [productListParamNames.gender]: genderUrlValue(filters.gender),
    [productListParamNames.state]: filters.state === '' ? null : urlValueByState[filters.state],
    [productListParamNames.lowProfit]: filters.isLowProfitOnly ? lowProfitUrlValue : null,
    [productListParamNames.discontinued]: filters.includeDiscontinued ? catalogFilterOnValue : null,
    [productListParamNames.page]: page === firstPage ? null : page,
  };
}

/** How many filters besides the search are in use, for the "Filtros (n)" button of a phone. */
export function activeFilterCount(filters: ProductFilters): number {
  return [
    filters.brandName !== '',
    filters.gender !== '',
    filters.state !== '',
    filters.isLowProfitOnly,
    filters.includeDiscontinued,
  ].filter(Boolean).length;
}
