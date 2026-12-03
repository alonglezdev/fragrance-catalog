import { computed, inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AdminProduct, Gender } from '../../../../core/api/api-models';
import { firstErrorMessage } from '../../../../core/errors/error-messages';
import { productSearchParam } from '../../../../core/navigation/admin-links';
import { ToastService } from '../../../../core/toast/toast.service';
import {
  brandNamesOf,
  emptyProductFilters,
  filterProducts,
  ProductFilters,
  productsPageSize,
} from './product-filters';
import { productGenderOptions, productToastLabels } from './products-labels';
import { ProductsApi } from './products.api';

type ProductFlag = 'isHidden' | 'isFeatured';

const isFilterGender = (value: string): value is Gender =>
  productGenderOptions.some((option) => option.value === value);

/**
 * State of the product list of the panel. The whole list is loaded once and filtered on screen. Hiding and featuring
 * change the list right away and undo the change if the API fails; the toast offers to undo it on purpose.
 */
@Injectable()
export class ProductsStore {
  private readonly api = inject(ProductsApi);
  private readonly toastService = inject(ToastService);
  private readonly products = this.api.allProducts();
  private readonly currentFilters = signal<ProductFilters>({
    ...emptyProductFilters,
    search: inject(ActivatedRoute).snapshot.queryParamMap.get(productSearchParam) ?? '',
  });
  private readonly currentPage = signal(1);
  private readonly busyProductIds = signal<ReadonlySet<string>>(new Set());

  /** Filters in use. */
  readonly filters = this.currentFilters.asReadonly();
  /** Page on screen, starting at 1. */
  readonly page = this.currentPage.asReadonly();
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
  readonly filteredProducts = computed(() =>
    filterProducts(this.products.value(), this.currentFilters()),
  );
  /** How many products pass the filters. */
  readonly totalCount = computed(() => this.filteredProducts().length);
  /** Pages of the filtered list. */
  readonly totalPages = computed(() => Math.ceil(this.totalCount() / productsPageSize));
  /** Products of the page on screen. */
  readonly pageProducts = computed(() => {
    const start =
      (Math.min(this.currentPage(), Math.max(this.totalPages(), 1)) - 1) * productsPageSize;
    return this.filteredProducts().slice(start, start + productsPageSize);
  });

  /** Searches by name or brand and goes back to the first page. */
  search(text: string): void {
    this.changeFilters({ search: text });
  }

  /** Lists only one brand, or all with an empty name. */
  setBrand(brandName: string): void {
    this.changeFilters({ brandName });
  }

  /** Lists only one audience, or all with an empty value. */
  setGender(gender: string): void {
    this.changeFilters({ gender: isFilterGender(gender) ? gender : '' });
  }

  /** Lists only products earning less than the minimum, or all. */
  setLowProfitOnly(isLowProfitOnly: boolean): void {
    this.changeFilters({ isLowProfitOnly });
  }

  /** Lists discontinued products too, or leaves them out. */
  setIncludeDiscontinued(includeDiscontinued: boolean): void {
    this.changeFilters({ includeDiscontinued });
  }

  /** Shows another page of the filtered list. */
  goToPage(page: number): void {
    this.currentPage.set(page);
  }

  /** Loads the list again after a failure. */
  retry(): void {
    this.products.reload();
  }

  /** Hides a product from the catalog or shows it again. */
  setHidden(product: AdminProduct, isHidden: boolean): Promise<void> {
    const message = isHidden
      ? productToastLabels.hidden(product.name)
      : productToastLabels.shown(product.name);
    return this.changeFlag(product.id, 'isHidden', isHidden, message, true);
  }

  /** Features a product on the home page or takes it out. */
  setFeatured(product: AdminProduct, isFeatured: boolean): Promise<void> {
    const message = isFeatured
      ? productToastLabels.featured(product.name)
      : productToastLabels.unfeatured(product.name);
    return this.changeFlag(product.id, 'isFeatured', isFeatured, message, true);
  }

  private changeFilters(change: Partial<ProductFilters>): void {
    this.currentFilters.update((filters) => ({ ...filters, ...change }));
    this.currentPage.set(1);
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
