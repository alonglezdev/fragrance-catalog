import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  CatalogBrand,
  CatalogPage,
  CatalogProduct,
  CatalogProductDetail,
  CatalogProductsQuery,
  PopularBrand,
} from '../../../core/api/api-models';

const catalogPath = '/api/catalog';

/**
 * Typed reads of the public catalog. Each method creates a resource, so it must be called where injection works, such
 * as a store field; the resource reloads whenever the signals it reads change.
 */
@Injectable({ providedIn: 'root' })
export class CatalogApi {
  /** One page of the listing for the query; nothing is requested while the query is undefined. */
  products(
    query: () => CatalogProductsQuery | undefined,
  ): HttpResourceRef<CatalogPage | undefined> {
    return httpResource<CatalogPage>(() => {
      const params = query();
      return params ? { url: `${catalogPath}/products`, params: { ...params } } : undefined;
    });
  }

  /** Perfumes the administrator chose to feature on the home page. */
  featuredProducts(): HttpResourceRef<CatalogProduct[]> {
    return httpResource<CatalogProduct[]>(() => `${catalogPath}/products/featured`, {
      defaultValue: [],
    });
  }

  /** Perfumes the store added after its first import, the newest first; empty when there are none. */
  newArrivals(): HttpResourceRef<CatalogProduct[]> {
    return httpResource<CatalogProduct[]>(() => `${catalogPath}/products/new`, {
      defaultValue: [],
    });
  }

  /** Brands with the most visible perfumes, from most to fewest. */
  popularBrands(): HttpResourceRef<PopularBrand[]> {
    return httpResource<PopularBrand[]>(() => `${catalogPath}/brands/popular`, {
      defaultValue: [],
    });
  }

  /** Brands with at least one visible perfume. */
  brands(): HttpResourceRef<CatalogBrand[]> {
    return httpResource<CatalogBrand[]>(() => `${catalogPath}/brands`, { defaultValue: [] });
  }

  /** Perfumes to suggest on the page of a perfume, in the order the API chose; empty while there is no slug. */
  relatedProducts(slug: () => string | undefined): HttpResourceRef<CatalogProduct[]> {
    return httpResource<CatalogProduct[]>(
      () => {
        const productSlug = slug();
        return productSlug
          ? `${catalogPath}/products/${encodeURIComponent(productSlug)}/related`
          : undefined;
      },
      { defaultValue: [] },
    );
  }

  /** One perfume by its slug; the API answers 404 when it does not exist or is not visible. */
  product(slug: () => string | undefined): HttpResourceRef<CatalogProductDetail | undefined> {
    return httpResource<CatalogProductDetail>(() => {
      const productSlug = slug();
      return productSlug ? `${catalogPath}/products/${encodeURIComponent(productSlug)}` : undefined;
    });
  }
}
