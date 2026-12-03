import { AdminProduct, Gender } from '../../../../core/api/api-models';
import { searchableText } from '../../../../shared/util/searchable-text';

/** What narrows the product list of the panel. */
export interface ProductFilters {
  /** Text to find in the name or the brand, ignoring case and accents. */
  readonly search: string;
  /** Only this brand, or an empty string for all. */
  readonly brandName: string;
  /** Only this audience, or an empty string for all. */
  readonly gender: Gender | '';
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
  isLowProfitOnly: false,
  includeDiscontinued: false,
};

const matchesSearch = (product: AdminProduct, search: string): boolean =>
  search === '' || searchableText(`${product.brandName} ${product.name}`).includes(search);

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
