import { computed, inject, Injectable } from '@angular/core';
import { isConnectionFailure } from '../errors/api-error';
import { PopularBrandsApi } from './popular-brands.api';

/**
 * Brands with the most visible perfumes, loaded once per visit and shared by the home page and the footer, so a page
 * that shows both asks for them only once.
 */
@Injectable({ providedIn: 'root' })
export class PopularBrandsStore {
  private readonly resource = inject(PopularBrandsApi).popularBrands();

  /** Popular brands, most perfumes first; empty while they load or when they fail. */
  readonly brands = computed(() => (this.resource.hasValue() ? this.resource.value() : []));
  /** Whether the brands are loading. */
  readonly isLoading = computed(() => this.resource.isLoading());
  /** Whether the brands failed to load. */
  readonly hasError = computed(() => this.resource.status() === 'error');
  /** Whether the brands failed because the request never reached the store. */
  readonly isOffline = computed(() => isConnectionFailure(this.resource.error()));

  /** Loads the brands again. */
  reload(): void {
    this.resource.reload();
  }
}
