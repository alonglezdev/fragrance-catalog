import { computed, inject, Injectable } from '@angular/core';
import { groupBrandsByInitial } from './brand-index';
import { CatalogApi } from './catalog.api';

/** State of the page with every brand, from A to Z. */
@Injectable()
export class BrandsStore {
  private readonly brandList = inject(CatalogApi).brands();

  /** Brands with visible perfumes, grouped by their first letter. */
  readonly groups = computed(() =>
    groupBrandsByInitial(this.brandList.hasValue() ? this.brandList.value() : []),
  );
  /** Whether the brands are loading. */
  readonly isLoading = computed(() => this.brandList.isLoading());
  /** Whether the brands failed to load. */
  readonly hasError = computed(() => this.brandList.status() === 'error');

  /** Loads the brands again. */
  retry(): void {
    this.brandList.reload();
  }
}
