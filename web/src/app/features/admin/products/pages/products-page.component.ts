import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CheckboxComponent } from '../../../../shared/ui/checkbox/checkbox.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../../shared/ui/pagination/pagination.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../../../../shared/ui/select-field/select-field.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { TextActionDirective } from '../../../../shared/ui/text-action/text-action.directive';
import { TextFieldComponent } from '../../../../shared/ui/text-field/text-field.component';
import {
  AdminProductListComponent,
  ExceptionLink,
  ProductFlagChange,
} from '../components/admin-product-list/admin-product-list.component';
import { ProductBatchAction } from '../../../../core/api/api-models';
import { ConfirmDialogComponent } from '../../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { ProductBatchBarComponent } from '../components/product-batch-bar/product-batch-bar.component';
import {
  filterButtonLabel,
  productBatchLabels,
  productCountLabel,
  productGenderOptions,
  productStateOptions,
} from '../data-access/products-labels';
import { ProductsStore } from '../data-access/products.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

const skeletonRowCount = 6;
const filterPanelBaseClasses = 'gap-4 sm:grid-cols-2 lg:grid lg:flex-1 lg:grid-cols-4 lg:items-end';

/**
 * Products of the panel: the search, the filters (behind "Filtros (n)" on a phone and a tablet), the list with its
 * actions, and pages on screen.
 */
@Component({
  selector: 'app-products-page',
  imports: [
    PageHeaderComponent,
    AdminProductListComponent,
    ButtonComponent,
    ConfirmDialogComponent,
    ProductBatchBarComponent,
    CheckboxComponent,
    EmptyStateComponent,
    PaginationComponent,
    SelectFieldComponent,
    SkeletonComponent,
    TextActionDirective,
    TextFieldComponent,
  ],
  providers: [ProductsStore],
  templateUrl: './products-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  protected readonly store = inject(ProductsStore);
  private readonly router = inject(Router);
  protected readonly genderOptions: SelectOption[] = [...productGenderOptions];
  protected readonly skeletonRows = Array.from({ length: skeletonRowCount }, (_, index) => index);

  protected readonly brandOptions = computed<SelectOption[]>(() =>
    this.store.brandNames().map((brandName) => ({ value: brandName, label: brandName })),
  );
  protected readonly resultCount = computed(() => productCountLabel(this.store.totalCount()));
  protected readonly showsCount = computed(
    () => !this.store.isLoading() && !this.store.errorMessage(),
  );
  protected readonly isEmpty = computed(() => this.store.totalCount() === 0);
  protected readonly areFiltersOpen = signal(false);
  protected readonly filterButtonText = computed(() =>
    filterButtonLabel(this.store.activeFilterCount()),
  );
  protected readonly filterPanelClasses = computed(
    () => `${filterPanelBaseClasses} ${this.areFiltersOpen() ? 'grid' : 'hidden'}`,
  );

  protected readonly stateOptions = productStateOptions;
  protected readonly batchLabels = productBatchLabels;
  protected readonly isSelecting = signal(false);
  protected readonly showsBatchBar = computed(
    () => this.isSelecting() || this.store.selectedCount() > 0,
  );
  protected readonly isHideConfirmOpen = signal(false);
  protected readonly hideConfirmTitle = computed(() =>
    productBatchLabels.confirmHideTitle(this.store.selectedCount()),
  );
  protected readonly hideConfirmLabel = computed(() =>
    productBatchLabels.confirmHide(this.store.selectedCount()),
  );

  protected toggleSelecting(): void {
    if (this.isSelecting()) {
      this.stopSelecting();
      return;
    }
    this.isSelecting.set(true);
  }

  protected stopSelecting(): void {
    this.isSelecting.set(false);
    this.store.clearSelection();
  }

  protected chooseBatchAction(action: ProductBatchAction): void {
    if (action === 'Hide') {
      this.isHideConfirmOpen.set(true);
      return;
    }
    void this.store.changeSelectedInBatch(action);
  }

  protected async confirmHide(): Promise<void> {
    await this.store.changeSelectedInBatch('Hide');
    this.isHideConfirmOpen.set(false);
  }

  protected toggleFilters(): void {
    this.areFiltersOpen.update((isOpen) => !isOpen);
  }

  protected openException(link: ExceptionLink): void {
    void this.router.navigate([link.path], { queryParams: link.queryParams });
  }

  protected changeHidden(change: ProductFlagChange): void {
    void this.store.setHidden(change.product, change.value);
  }

  protected changeFeatured(change: ProductFlagChange): void {
    void this.store.setFeatured(change.product, change.value);
  }
}
