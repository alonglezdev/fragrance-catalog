import { computed, DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { CatalogSort } from '../../../core/api/api-models';
import { firstErrorMessage } from '../../../core/errors/error-messages';
import { ActiveFilter, activeFiltersOf } from './active-filters';
import { CatalogApi } from './catalog.api';
import {
  apiQueryFromFilters,
  changeFilters,
  emptyListingFilters,
  filtersFromQueryParams,
  GenderFilter,
  hasActiveFilters,
  ListingFilters,
  queryParamsFromFilters,
} from './listing-filters';

/** Wait after the last keystroke before searching or applying a price, so typing does not fire a request per letter. */
export const typingDebounceMs = 400;

/**
 * State of the perfume listing. The address bar is the source of truth: filters are read from the query params and every
 * change navigates, so a link can be shared and Back returns to the previous filters.
 */
@Injectable()
export class CatalogStore {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CatalogApi);
  private readonly typedChanges = new Subject<Partial<ListingFilters>>();

  private readonly queryParams = toSignal(this.route.queryParams, {
    initialValue: this.route.snapshot.queryParams,
  });

  /** What the customer chose, read from the address bar. */
  readonly filters = computed(() => filtersFromQueryParams(this.queryParams()));

  private readonly productPage = this.api.products(() => apiQueryFromFilters(this.filters()));
  private readonly brandList = this.api.brands();

  /** Perfumes of the current page. */
  readonly products = computed(() => this.productPage.value()?.items ?? []);
  /** Number of perfumes that match, across every page. */
  readonly totalCount = computed(() => this.productPage.value()?.totalCount ?? 0);
  /** Number of pages that match. */
  readonly totalPages = computed(() => this.productPage.value()?.totalPages ?? 0);
  /** Brands to filter by. */
  readonly brands = computed(() => this.brandList.value());
  /** Whether the page of perfumes is loading. */
  readonly isLoading = computed(() => this.productPage.isLoading());
  /** Message of the last failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.productPage.error();
    return error ? firstErrorMessage(error) : null;
  });
  /** Whether the load finished without any perfume to show. */
  readonly isEmpty = computed(
    () => !this.isLoading() && !this.errorMessage() && this.products().length === 0,
  );
  /** Whether the customer narrowed the listing. */
  readonly hasActiveFilters = computed(() => hasActiveFilters(this.filters()));
  /** Filters applied now, other than the search. */
  readonly activeFilters = computed(() => activeFiltersOf(this.filters(), this.brands()));

  constructor() {
    this.typedChanges
      .pipe(debounceTime(typingDebounceMs), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((change) => this.applyChange(change));
  }

  /** Searches by perfume or brand name once the customer stops typing. */
  search(text: string): void {
    this.typedChanges.next({ search: text.trim() });
  }

  /** Limits the listing to a price range once the customer stops typing. */
  setPriceRange(minPrice: number | null, maxPrice: number | null): void {
    this.typedChanges.next({ minPrice, maxPrice });
  }

  /** Shows only one brand, or every brand with null. */
  setBrand(brandSlug: string | null): void {
    this.applyChange({ brandSlug });
  }

  /** Shows only one gender, or every gender with null. */
  setGender(gender: GenderFilter | null): void {
    this.applyChange({ gender });
  }

  /** Changes the order of the listing. */
  setSort(sort: CatalogSort): void {
    this.applyChange({ sort });
  }

  /** Shows only perfumes on sale, or all of them. */
  setOnSaleOnly(isOnSaleOnly: boolean): void {
    this.applyChange({ isOnSaleOnly });
  }

  /** Removes one of the applied filters. */
  removeFilter(filter: ActiveFilter): void {
    this.applyChange(filter.removal);
  }

  /** Moves to another page of the same listing. */
  goToPage(page: number): void {
    this.applyChange({ page });
  }

  /** Removes every filter and the search, keeping nothing but the default order. */
  clearFilters(): void {
    this.navigate(emptyListingFilters);
  }

  /** Loads the current page again after a failure. */
  retry(): void {
    this.productPage.reload();
  }

  private applyChange(change: Partial<ListingFilters>): void {
    this.navigate(changeFilters(this.filters(), change));
  }

  private navigate(filters: ListingFilters): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: queryParamsFromFilters(filters),
    });
  }
}
