import { computed, DestroyRef, effect, inject, Injectable, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { CatalogSort } from '../../../core/api/api-models';
import { firstErrorMessage } from '../../../core/errors/error-messages';
import { ActiveFilter, activeFiltersOf } from './active-filters';
import { CatalogApi } from './catalog.api';
import { ListingCache } from './listing-cache';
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
  private readonly cache = inject(ListingCache);
  private readonly typing = new Subject<void>();
  private typedChange: Partial<ListingFilters> = {};

  private readonly queryParams = toSignal(this.route.queryParams, {
    initialValue: this.route.snapshot.queryParams,
  });

  /** What the customer chose, read from the address bar. */
  readonly filters = computed(() => filtersFromQueryParams(this.queryParams()));

  private readonly query = computed(() => apiQueryFromFilters(this.filters()));
  private readonly productPage = this.api.products(this.query);
  private readonly brandList = this.api.brands();
  private readonly loadedPage = computed(() =>
    this.productPage.hasValue() ? this.productPage.value() : undefined,
  );
  private readonly currentPage = computed(() => this.loadedPage() ?? this.cache.find(this.query()));

  /** Perfumes of the current page. */
  readonly products = computed(() => this.currentPage()?.items ?? []);
  /** Number of perfumes that match, across every page. */
  readonly totalCount = computed(() => this.currentPage()?.totalCount ?? 0);
  /** Number of pages that match. */
  readonly totalPages = computed(() => this.currentPage()?.totalPages ?? 0);
  /** Brands to filter by. */
  readonly brands = computed(() => (this.brandList.hasValue() ? this.brandList.value() : []));
  private readonly isBeyondLastPage = computed(
    () => this.totalPages() > 0 && this.filters().page > this.totalPages(),
  );
  /** Whether there are no perfumes to show yet because they are loading. */
  readonly isLoading = computed(
    () => (this.productPage.isLoading() && !this.currentPage()) || this.isBeyondLastPage(),
  );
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
    this.typing
      .pipe(debounceTime(typingDebounceMs), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.applyTypedChange());
    effect(() => this.rememberLoadedPage());
    effect(() => {
      if (this.isBeyondLastPage()) {
        this.goToLastPage();
      }
    });
  }

  /** Searches by perfume or brand name once the customer stops typing. */
  search(text: string): void {
    this.applyOnceTypingStops({ search: text.trim() });
  }

  /** Changes one or both ends of the price range once the customer stops typing. */
  setPriceRange(range: Partial<Pick<ListingFilters, 'minPrice' | 'maxPrice'>>): void {
    this.applyOnceTypingStops(range);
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
    this.typedChange = {};
    this.navigate(emptyListingFilters);
  }

  /** Loads the current page again after a failure. */
  retry(): void {
    this.productPage.reload();
    if (this.brandList.error()) {
      this.brandList.reload();
    }
  }

  private applyChange(change: Partial<ListingFilters>): void {
    const fullChange = { ...this.typedChange, ...change };
    this.typedChange = {};
    this.navigate(changeFilters(this.filters(), fullChange));
  }

  private applyOnceTypingStops(change: Partial<ListingFilters>): void {
    this.typedChange = { ...this.typedChange, ...change };
    this.typing.next();
  }

  private applyTypedChange(): void {
    if (Object.keys(this.typedChange).length > 0) {
      this.applyChange({});
    }
  }

  private rememberLoadedPage(): void {
    const page = this.loadedPage();
    if (page) {
      this.cache.remember(this.query(), page);
    }
  }

  private goToLastPage(): void {
    const lastPage = changeFilters(untracked(this.filters), { page: untracked(this.totalPages) });
    this.navigate(lastPage, { replaceUrl: true });
  }

  private navigate(filters: ListingFilters, extras: NavigationExtras = {}): void {
    void this.router.navigate([], {
      ...extras,
      relativeTo: this.route,
      queryParams: queryParamsFromFilters(filters),
    });
  }
}
