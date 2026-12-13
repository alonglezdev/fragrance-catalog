import { HttpResourceRef } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { CatalogPage, CatalogProductsQuery } from '../../../core/api/api-models';
import { isConnectionFailure } from '../../../core/errors/api-error';
import { CatalogApi } from './catalog.api';

/** Most perfumes a row of the home page shows; the rest are one tap away in the listing. */
export const shelfProductCount = 8;

const offersQuery: CatalogProductsQuery = { IsOnSaleOnly: true, PageSize: shelfProductCount };
const catalogQuery: CatalogProductsQuery = { Sort: 'PriceDescending', PageSize: shelfProductCount };

/** Rows of perfumes on the home page, in the order they appear. */
export type HomeShelf = 'offers' | 'featured' | 'discovery';

/**
 * What the row that never goes empty shows: the perfumes the store added lately, or, when there are none, a look at the
 * catalog from the most expensive down, which shows the best known houses.
 */
export type DiscoveryKind = 'newArrivals' | 'catalog';

const pageOf = (resource: HttpResourceRef<CatalogPage | undefined>): CatalogPage | undefined =>
  resource.hasValue() ? resource.value() : undefined;

const listOf = <T>(resource: HttpResourceRef<T[]>): T[] =>
  resource.hasValue() ? resource.value() : [];

const hasFailed = (resource: HttpResourceRef<unknown>): boolean => resource.status() === 'error';

/**
 * State of the home page. Each section loads and fails on its own, and a section with nothing to show is left out,
 * except the discovery row, which falls back to the catalog so the page always has perfumes.
 */
@Injectable()
export class HomeStore {
  private readonly api = inject(CatalogApi);
  private readonly offerPage = this.api.products(() => offersQuery);
  private readonly featured = this.api.featuredProducts();
  private readonly newArrivals = this.api.newArrivals();
  private readonly isNewArrivalsUnavailable = computed(
    () =>
      hasFailed(this.newArrivals) ||
      (this.newArrivals.status() === 'resolved' && listOf(this.newArrivals).length === 0),
  );
  private readonly catalogPage = this.api.products(() => catalogQuery);
  private readonly popularBrandList = this.api.popularBrands();

  /** Perfumes on offer, at most one row. */
  readonly offers = computed(() => pageOf(this.offerPage)?.items ?? []);
  /** How many perfumes are on offer in the whole catalog. */
  readonly offerCount = computed(() => pageOf(this.offerPage)?.totalCount ?? 0);
  /** Whether the offers are loading. */
  readonly isLoadingOffers = computed(() => this.offerPage.isLoading());
  /**
   * Whether the offers row is shown. With no perfume on offer it is left out, and also when the offers fail: the row is
   * optional, and the error of the discovery row already offers to load every row again.
   */
  readonly showsOffers = computed(() => this.isLoadingOffers() || this.offers().length > 0);
  /** Whether the offers row links to the listing, because the catalog has more offers than the row shows. */
  readonly hasMoreOffers = computed(() => this.offerCount() > this.offers().length);

  /** Perfumes the administrator featured, without those the offers row already shows. */
  readonly featuredProducts = computed(() => {
    const offerSlugs = new Set(this.offers().map((product) => product.slug));
    return listOf(this.featured).filter((product) => !offerSlugs.has(product.slug));
  });
  /** Whether the featured perfumes are loading. */
  readonly isLoadingFeatured = computed(() => this.featured.isLoading());
  /** Whether the featured row is shown; with nothing new to feature, or when it fails, it is left out like the offers. */
  readonly showsFeatured = computed(
    () => this.isLoadingFeatured() || this.featuredProducts().length > 0,
  );

  /** What the discovery row shows: the new arrivals, or the catalog when there are none or they failed. */
  readonly discoveryKind = computed<DiscoveryKind>(() =>
    this.isNewArrivalsUnavailable() ? 'catalog' : 'newArrivals',
  );
  /** Perfumes of the discovery row. */
  readonly discoveryProducts = computed(() =>
    this.discoveryKind() === 'catalog'
      ? (pageOf(this.catalogPage)?.items ?? [])
      : listOf(this.newArrivals).slice(0, shelfProductCount),
  );
  /** How many perfumes the whole catalog has, for the link at the end of the discovery row. */
  readonly catalogCount = computed(() => pageOf(this.catalogPage)?.totalCount ?? 0);
  /** Whether the discovery row is loading, including the fallback to the catalog. */
  readonly isLoadingDiscovery = computed(
    () =>
      this.newArrivals.isLoading() ||
      (this.discoveryKind() === 'catalog' && this.catalogPage.isLoading()),
  );
  /** Whether the discovery row failed; only when the new arrivals are missing and even the catalog could not load. */
  readonly hasDiscoveryError = computed(
    () => this.discoveryKind() === 'catalog' && hasFailed(this.catalogPage),
  );

  /** Whether the discovery row is shown; only a catalog with no perfume at all leaves it out. */
  readonly showsDiscovery = computed(
    () =>
      this.isLoadingDiscovery() || this.hasDiscoveryError() || this.discoveryProducts().length > 0,
  );

  /** Whether the discovery row failed because the request never reached the store, rather than the store failing. */
  readonly isDiscoveryOffline = computed(() => isConnectionFailure(this.catalogPage.error()));

  /** The first row on the page, whose first photos load before any other. */
  readonly firstShelf = computed<HomeShelf>(() => {
    if (this.showsOffers()) {
      return 'offers';
    }
    return this.showsFeatured() ? 'featured' : 'discovery';
  });

  /** Brands with the most visible perfumes. */
  readonly popularBrands = computed(() => listOf(this.popularBrandList));
  /** Whether the popular brands are loading. */
  readonly isLoadingPopularBrands = computed(() => this.popularBrandList.isLoading());
  /** Whether the popular brands failed to load. */
  readonly hasPopularBrandsError = computed(() => hasFailed(this.popularBrandList));
  /** Whether the popular brands failed because the request never reached the store. */
  readonly isPopularBrandsOffline = computed(() =>
    isConnectionFailure(this.popularBrandList.error()),
  );
  /** Whether the brands section is shown; with no brand to list it is left out. */
  readonly showsPopularBrands = computed(
    () =>
      this.isLoadingPopularBrands() ||
      this.hasPopularBrandsError() ||
      this.popularBrands().length > 0,
  );

  /** Loads again every row of perfumes that failed, starting the discovery row from the new arrivals. */
  retryPerfumes(): void {
    [this.offerPage, this.featured, this.newArrivals, this.catalogPage]
      .filter(hasFailed)
      .forEach((resource) => resource.reload());
  }

  /** Loads the popular brands again. */
  retryPopularBrands(): void {
    this.popularBrandList.reload();
  }
}
