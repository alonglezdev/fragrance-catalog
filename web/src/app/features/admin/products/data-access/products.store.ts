import { computed, DestroyRef, inject, Injectable, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { AdminProduct, Gender, ProductBatchAction } from '../../../../core/api/api-models';
import { firstErrorMessage } from '../../../../core/errors/error-messages';
import { ToastService } from '../../../../core/toast/toast.service';
import { perfumeText } from '../../../../shared/util/perfume-text';
import {
  activeFilterCount,
  brandNamesOf,
  emptyProductFilters,
  filterProducts,
  ProductFilters,
  productListFromQueryParams,
  ProductStateFilter,
  productsPageSize,
  queryParamsFromProductList,
} from './product-filters';
import {
  productStateOptions,
  productBatchDoneText,
  productGenderOptions,
  productToastLabels,
} from './products-labels';
import { ProductsApi } from './products.api';

type ProductFlag = 'isHidden' | 'isFeatured';

const isFilterGender = (value: string): value is Gender =>
  productGenderOptions.some((option) => option.value === value);

const isStateFilter = (value: string): value is ProductStateFilter =>
  productStateOptions.some((option) => option.value === value);

const searchTypingPauseMs = 300;

const batchChanges: Readonly<Record<ProductBatchAction, Partial<AdminProduct>>> = {
  Hide: { isHidden: true },
  Show: { isHidden: false },
  Feature: { isFeatured: true },
  Unfeature: { isFeatured: false },
};

/**
 * State of the product list of the panel. The whole list is loaded once and filtered on screen. The filters and the page
 * live in the address bar, so going back or reloading keeps them; the search waits for a pause in the typing before it
 * writes the address. Hiding and featuring change the list right away and undo the change if the API fails; the toast
 * offers to undo it on purpose.
 */
@Injectable()
export class ProductsStore {
  private readonly api = inject(ProductsApi);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly products = this.api.allProducts();
  private readonly queryParams = toSignal(this.route.queryParams, {
    initialValue: this.route.snapshot.queryParams,
  });
  private readonly addressState = computed(() => productListFromQueryParams(this.queryParams()));
  private readonly typedSearch = linkedSignal(() => this.addressState().filters.search);
  private readonly searchTyped = new Subject<void>();
  private readonly busyProductIds = signal<ReadonlySet<string>>(new Set());

  /** Filters in use, with the search as typed even before it reaches the address bar. */
  readonly filters = computed<ProductFilters>(() => ({
    ...this.addressState().filters,
    search: this.typedSearch(),
  }));
  /** Page on screen, starting at 1; back to the first one while a new search is being typed. */
  readonly page = computed(() =>
    this.typedSearch() === this.addressState().filters.search ? this.addressState().page : 1,
  );
  /** How many filters besides the search are in use. */
  readonly activeFilterCount = computed(() => activeFilterCount(this.filters()));

  private readonly listKey = computed(() =>
    JSON.stringify(queryParamsFromProductList({ filters: this.filters(), page: this.page() })),
  );
  private readonly chosenIds = linkedSignal<string, ReadonlySet<string>>({
    source: this.listKey,
    computation: () => new Set(),
  });
  private readonly isBatchSaving = signal(false);

  /** Products chosen for a batch action; the choice starts over when the filters or the page change. */
  readonly selectedIds = this.chosenIds.asReadonly();
  /** How many products are chosen. */
  readonly selectedCount = computed(() => this.chosenIds().size);
  /** Whether a batch action is on its way to the API. */
  readonly isBatchRunning = this.isBatchSaving.asReadonly();
  /** Products waiting for the API after hiding or featuring them, so their buttons wait too. */
  readonly pendingProductIds = this.busyProductIds.asReadonly();
  /** Whether the list is loading for the first time or again. */
  readonly isLoading = computed(() => this.products.isLoading());
  /** Message of the last failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.products.error();
    return error ? firstErrorMessage(error) : null;
  });
  /** Brands to filter by. */
  readonly brandNames = computed(() => brandNamesOf(this.products.value()));
  /** Products that pass the filters. */
  readonly filteredProducts = computed(() => filterProducts(this.products.value(), this.filters()));
  /** How many products pass the filters. */
  readonly totalCount = computed(() => this.filteredProducts().length);
  /** Pages of the filtered list. */
  readonly totalPages = computed(() => Math.ceil(this.totalCount() / productsPageSize));
  /** Products of the page on screen. */
  readonly pageProducts = computed(() => {
    const start = (Math.min(this.page(), Math.max(this.totalPages(), 1)) - 1) * productsPageSize;
    return this.filteredProducts().slice(start, start + productsPageSize);
  });

  constructor() {
    this.searchTyped
      .pipe(debounceTime(searchTypingPauseMs), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.writeAddress({ search: this.typedSearch() }, true));
  }

  /** Searches by name or brand right away, and writes the search to the address once the typing pauses. */
  search(text: string): void {
    this.typedSearch.set(text);
    this.searchTyped.next();
  }

  /** Lists only one brand, or all with an empty name. */
  setBrand(brandName: string): void {
    this.changeFilters({ brandName });
  }

  /** Lists only one audience, or all with an empty value. */
  setGender(gender: string): void {
    this.changeFilters({ gender: isFilterGender(gender) ? gender : '' });
  }

  /** Lists only hidden, featured or exception-priced products, or all with an empty value. */
  setState(state: string): void {
    this.changeFilters({ state: isStateFilter(state) ? state : '' });
  }

  /** Lists only products earning less than the minimum, or all. */
  setLowProfitOnly(isLowProfitOnly: boolean): void {
    this.changeFilters({ isLowProfitOnly });
  }

  /** Lists discontinued products too, or leaves them out. */
  setIncludeDiscontinued(includeDiscontinued: boolean): void {
    this.changeFilters({ includeDiscontinued });
  }

  /** Lists every perfume again, with no search and no filter. */
  clearFilters(): void {
    this.typedSearch.set('');
    this.navigate({ filters: emptyProductFilters, page: 1 });
  }

  /** Shows another page of the filtered list. */
  goToPage(page: number): void {
    this.navigate({ filters: this.filters(), page });
  }

  /** Loads the list again after a failure. */
  retry(): void {
    this.products.reload();
  }

  /** Hides a product from the catalog or shows it again. */
  setHidden(product: AdminProduct, isHidden: boolean): Promise<void> {
    const message = isHidden
      ? productToastLabels.hidden(perfumeText(product))
      : productToastLabels.shown(perfumeText(product));
    return this.changeFlag(product.id, 'isHidden', isHidden, message, true);
  }

  /** Features a product on the home page or takes it out. */
  setFeatured(product: AdminProduct, isFeatured: boolean): Promise<void> {
    const message = isFeatured
      ? productToastLabels.featured(perfumeText(product))
      : productToastLabels.unfeatured(perfumeText(product));
    return this.changeFlag(product.id, 'isFeatured', isFeatured, message, true);
  }

  /** Whether every product of the page on screen is chosen. */
  readonly isPageSelected = computed(() => {
    const products = this.pageProducts();
    return products.length > 0 && products.every((product) => this.chosenIds().has(product.id));
  });

  /** Chooses a product for a batch action, or takes it out of the choice. */
  toggleSelected(productId: string): void {
    this.chosenIds.update((ids) => {
      const next = new Set(ids);
      if (!next.delete(productId)) {
        next.add(productId);
      }
      return next;
    });
  }

  /** Chooses every product of the page on screen, or none of them. */
  setPageSelected(isSelected: boolean): void {
    this.chosenIds.set(new Set(isSelected ? this.pageProducts().map((product) => product.id) : []));
  }

  /** Forgets the products chosen. */
  clearSelection(): void {
    this.chosenIds.set(new Set());
  }

  /**
   * Hides, shows, features or unfeatures every chosen product in one request. The list changes once the API confirms,
   * since a batch is all or none; the toast says what changed and what already was so.
   */
  async changeSelectedInBatch(action: ProductBatchAction): Promise<void> {
    const productIds = [...this.chosenIds()];
    if (productIds.length === 0 || this.isBatchSaving()) {
      return;
    }
    this.isBatchSaving.set(true);
    try {
      const result = await this.api.changeInBatch(productIds, action);
      this.patchProducts(new Set(productIds), batchChanges[action]);
      this.chosenIds.set(new Set());
      this.toastService.success(
        productBatchDoneText(action, result.changedCount, result.unchangedCount),
      );
    } catch (error: unknown) {
      this.toastService.error(firstErrorMessage(error));
    } finally {
      this.isBatchSaving.set(false);
    }
  }

  private changeFilters(change: Partial<ProductFilters>): void {
    this.writeAddress(change, false);
  }

  private writeAddress(change: Partial<ProductFilters>, isTyping: boolean): void {
    this.navigate({ filters: { ...this.filters(), ...change }, page: 1 }, isTyping);
  }

  private navigate(state: { filters: ProductFilters; page: number }, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: queryParamsFromProductList(state),
      replaceUrl,
    });
  }

  private async changeFlag(
    productId: string,
    flag: ProductFlag,
    value: boolean,
    message: string,
    canUndo: boolean,
  ): Promise<void> {
    if (this.busyProductIds().has(productId)) {
      return;
    }
    this.patchProduct(productId, { [flag]: value });
    this.markBusy(productId, true);
    try {
      await this.callApi(productId, flag, value);
      this.toastService.success(
        message,
        canUndo ? this.undoAction(productId, flag, value) : undefined,
      );
    } catch (error: unknown) {
      this.patchProduct(productId, { [flag]: !value });
      this.toastService.error(firstErrorMessage(error));
    } finally {
      this.markBusy(productId, false);
    }
  }

  private undoAction(productId: string, flag: ProductFlag, value: boolean) {
    return {
      label: productToastLabels.undo,
      run: () => void this.changeFlag(productId, flag, !value, productToastLabels.undone, false),
    };
  }

  private callApi(productId: string, flag: ProductFlag, value: boolean): Promise<void> {
    if (flag === 'isHidden') {
      return value ? this.api.hide(productId) : this.api.show(productId);
    }
    return value ? this.api.feature(productId) : this.api.unfeature(productId);
  }

  private patchProduct(productId: string, change: Partial<AdminProduct>): void {
    this.products.value.update((products) =>
      products.map((product) => (product.id === productId ? { ...product, ...change } : product)),
    );
  }

  private patchProducts(productIds: ReadonlySet<string>, change: Partial<AdminProduct>): void {
    this.products.value.update((products) =>
      products.map((product) => (productIds.has(product.id) ? { ...product, ...change } : product)),
    );
  }

  private markBusy(productId: string, isBusy: boolean): void {
    this.busyProductIds.update((ids) => {
      const next = new Set(ids);
      if (isBusy) {
        next.add(productId);
      } else {
        next.delete(productId);
      }
      return next;
    });
  }
}
