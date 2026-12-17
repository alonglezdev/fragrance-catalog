import {
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationExtras, Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { CatalogSort } from '../../../core/api/api-models';
import { isConnectionFailure, isServerFailure } from '../../../core/errors/api-error';
import { firstErrorMessage } from '../../../core/errors/error-messages';
import { ActiveFilter, activeFiltersOf } from './active-filters';
import { CatalogApi } from './catalog.api';
import { loadErrorHint } from './catalog-labels';
import { ListingCache } from './listing-cache';
import {
  apiQueryFromFilters,
  changeFilters,
  filtersFromQueryParams,
  GenderFilter,
  hasActiveFilters,
  hasInvertedPrices,
  ListingFilters,
  PriceRange,
  queryParamsFromFilters,
  withoutFilters,
} from './listing-filters';

/** Wait after the last keystroke before searching or applying a price, so typing does not fire a request per letter. */
export const typingDebounceMs = 400;

/**
 * State of the perfume listing. The address bar is the source of truth: filters are read from the query params and every
 * change navigates, so a link can be shared and Back returns to the previous filters. Typing in the search box replaces
 * the current address instead, so Back does not go through every pause.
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

  private readonly appliedPrices = computed<PriceRange>(
    () => ({ minPrice: this.filters().minPrice, maxPrice: this.filters().maxPrice }),
    { equal: (a, b) => a.minPrice === b.minPrice && a.maxPrice === b.maxPrice },
  );
  private readonly typedPrices = linkedSignal(() => this.appliedPrices());
  private readonly isTypingPrices = signal(false);

  /** Price range in the fields: the one applied, or the one being typed. */
  readonly priceRange = this.typedPrices.asReadonly();
  /** Whether the range in the fields cannot match anything, so it was not applied. It waits until typing stops. */
  readonly hasPriceRangeError = computed(
    () => !this.isTypingPrices() && hasInvertedPrices(this.typedPrices()),
  );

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
  /**
   * Message of the last failed load, or null. Like the rest of the catalog, it blames the connection only when the
   * request never reached the store, and says when the store failed; a refused filter keeps the message of its code.
   */
  readonly errorMessage = computed(() => {
    const error = this.productPage.error();
    if (!error) {
      return null;
    }
    if (isConnectionFailure(error) || isServerFailure(error)) {
      return loadErrorHint(isConnectionFailure(error));
    }
    return firstErrorMessage(error);
  });
  /** Whether the load finished without any perfume to show. */
  readonly isEmpty = computed(
    () => !this.isLoading() && !this.errorMessage() && this.products().length === 0,
  );
  /** Whether any filter narrows the listing, other than the search. */
  readonly hasActiveFilters = computed(() => hasActiveFilters(this.filters()));
  /** Filters applied now, other than the search. */
  readonly activeFilters = computed(() => activeFiltersOf(this.filters(), this.brands()));

  /** Name of the brand the listing is limited to, or null for every brand or while brands load. */
  readonly activeBrandName = computed(
    () => this.brands().find((brand) => brand.slug === this.filters().brandSlug)?.name ?? null,
  );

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

  /** Changes one or both ends of the price range once the customer stops typing, unless the range is inverted. */
  setPriceRange(range: Partial<PriceRange>): void {
    this.typedPrices.update((current) => ({ ...current, ...range }));
    this.isTypingPrices.set(true);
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

  /** Shows only gift sets, or all perfumes. */
  setGiftSetOnly(isGiftSetOnly: boolean): void {
    this.applyChange({ isGiftSetOnly });
  }

  /** Removes one of the applied filters. */
  removeFilter(filter: ActiveFilter): void {
    this.applyChange(filter.removal);
  }

  /** Moves to another page of the same listing. */
  goToPage(page: number): void {
    this.applyChange({ page });
  }

  /** Removes every filter, keeping the search and the order. */
  clearFilters(): void {
    const typedChange = this.takeTypedChange();
    this.typedPrices.set({ minPrice: null, maxPrice: null });
    this.navigate(withoutFilters({ ...this.filters(), ...typedChange }));
  }

  /** Loads the current page again after a failure. */
  retry(): void {
    this.productPage.reload();
    if (this.brandList.error()) {
      this.brandList.reload();
    }
  }

  private applyChange(change: Partial<ListingFilters>): void {
    this.navigate(changeFilters(this.filters(), { ...this.takeTypedChange(), ...change }));
  }

  private applyOnceTypingStops(change: Partial<ListingFilters>): void {
    this.typedChange = { ...this.typedChange, ...change };
    this.typing.next();
  }

  private applyTypedChange(): void {
    const change = this.takeTypedChange();
    const changedFields = Object.keys(change);
    if (changedFields.length === 0) {
      return;
    }
    const isSearchOnly = changedFields.every((field) => field === 'search');
    this.navigate(changeFilters(this.filters(), change), { replaceUrl: isSearchOnly });
  }

  private takeTypedChange(): Partial<ListingFilters> {
    const { minPrice, maxPrice, ...otherChanges } = this.typedChange;
    const hasTypedPrices = minPrice !== undefined || maxPrice !== undefined;
    const prices = this.typedPrices();
    this.typedChange = {};
    this.isTypingPrices.set(false);
    return hasTypedPrices && !hasInvertedPrices(prices)
      ? { ...otherChanges, ...prices }
      : otherChanges;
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
