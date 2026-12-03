import { computed, inject, Injectable } from '@angular/core';
import { CatalogApi } from './catalog.api';

/** State of the home page: featured perfumes and brands, each loading and failing on its own. */
@Injectable()
export class HomeStore {
  private readonly api = inject(CatalogApi);
  private readonly featured = this.api.featuredProducts();
  private readonly brandList = this.api.brands();

  /** Perfumes the administrator featured. */
  readonly featuredProducts = computed(() => this.featured.value());
  /** Whether the featured perfumes are loading. */
  readonly isLoadingFeatured = computed(() => this.featured.isLoading());
  /** Whether the featured perfumes failed to load. */
  readonly hasFeaturedError = computed(() => this.featured.status() === 'error');
  /** Whether the featured section has something to show; with no featured perfumes it is left out. */
  readonly showsFeatured = computed(
    () => this.isLoadingFeatured() || this.hasFeaturedError() || this.featuredProducts().length > 0,
  );

  /** Brands with visible perfumes. */
  readonly brands = computed(() => this.brandList.value());
  /** Whether the brands are loading. */
  readonly isLoadingBrands = computed(() => this.brandList.isLoading());
  /** Whether the brands failed to load. */
  readonly hasBrandsError = computed(() => this.brandList.status() === 'error');

  /** Loads the featured perfumes again. */
  retryFeatured(): void {
    this.featured.reload();
  }

  /** Loads the brands again. */
  retryBrands(): void {
    this.brandList.reload();
  }
}
