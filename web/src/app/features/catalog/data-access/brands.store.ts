import { computed, inject, Injectable } from '@angular/core';
import { isConnectionFailure } from '../../../core/errors/api-error';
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

  /** Whether the brands failed because the request never reached the store. */
  readonly isOffline = computed(() => isConnectionFailure(this.brandList.error()));
  /** Whether the brands loaded and there is none, as in a catalog with nothing visible yet. */
  readonly isEmpty = computed(
    () => !this.isLoading() && !this.hasError() && this.groups().length === 0,
  );

  /** Loads the brands again. */
  retry(): void {
    this.brandList.reload();
  }
}
