import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CheckboxComponent } from '../../../../shared/ui/checkbox/checkbox.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../../shared/ui/pagination/pagination.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../../../../shared/ui/select-field/select-field.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { TextFieldComponent } from '../../../../shared/ui/text-field/text-field.component';
import {
  AdminProductListComponent,
  ProductFlagChange,
} from '../components/admin-product-list/admin-product-list.component';
import { productCountLabel, productGenderOptions } from '../data-access/products-labels';
import { ProductsStore } from '../data-access/products.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

const skeletonRowCount = 6;

/** Products of the panel: search and filters, the list with its actions, and pages on screen. */
@Component({
  selector: 'app-products-page',
  imports: [
    PageHeaderComponent,
    AdminProductListComponent,
    ButtonComponent,
    CheckboxComponent,
    EmptyStateComponent,
    PaginationComponent,
    SelectFieldComponent,
    SkeletonComponent,
    TextFieldComponent,
  ],
  providers: [ProductsStore],
  templateUrl: './products-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  protected readonly store = inject(ProductsStore);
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

  protected changeHidden(change: ProductFlagChange): void {
    void this.store.setHidden(change.product, change.value);
  }

  protected changeFeatured(change: ProductFlagChange): void {
    void this.store.setFeatured(change.product, change.value);
  }
}
