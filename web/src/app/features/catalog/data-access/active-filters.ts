import { CatalogBrand } from '../../../core/api/api-models';
import {
  genderLabels,
  giftSetOnlyLabel,
  maxPriceLabel,
  minPriceLabel,
  saleOnlyLabel,
} from './catalog-labels';
import { hasInvertedPrices, ListingFilters } from './listing-filters';

/** A filter the customer applied, ready to show as a chip that removes it. */
export interface ActiveFilter {
  /** Which filter it is; there is at most one of each. */
  readonly key: keyof ListingFilters;
  /** What the filter limits the listing to, such as "Lattafa" or "Hasta $1,500". */
  readonly label: string;
  /** Change to the listing that removes the filter. */
  readonly removal: Partial<ListingFilters>;
}

/**
 * Filters that narrow the listing, in the order of the filter panel. The search is left out because its box already
 * shows it, and so is a price range that cannot match anything, because it is not applied. A brand that is not in the list, as while brands load, is named by its slug.
 */
export function activeFiltersOf(
  filters: ListingFilters,
  brands: readonly CatalogBrand[],
): ActiveFilter[] {
  const { brandSlug, gender, isOnSaleOnly, isGiftSetOnly } = filters;
  const { minPrice, maxPrice } = hasInvertedPrices(filters)
    ? { minPrice: null, maxPrice: null }
    : filters;
  const active: ActiveFilter[] = [];
  if (brandSlug !== null) {
    const label = brands.find((brand) => brand.slug === brandSlug)?.name ?? brandSlug;
    active.push({ key: 'brandSlug', label, removal: { brandSlug: null } });
  }
  if (gender !== null) {
    active.push({ key: 'gender', label: genderLabels[gender], removal: { gender: null } });
  }
  if (minPrice !== null) {
    active.push({ key: 'minPrice', label: minPriceLabel(minPrice), removal: { minPrice: null } });
  }
  if (maxPrice !== null) {
    active.push({ key: 'maxPrice', label: maxPriceLabel(maxPrice), removal: { maxPrice: null } });
  }
  if (isOnSaleOnly) {
    active.push({ key: 'isOnSaleOnly', label: saleOnlyLabel, removal: { isOnSaleOnly: false } });
  }
  if (isGiftSetOnly) {
    active.push({
      key: 'isGiftSetOnly',
      label: giftSetOnlyLabel,
      removal: { isGiftSetOnly: false },
    });
  }
  return active;
}
