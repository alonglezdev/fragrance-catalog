import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  AdminProduct,
  ProductBatchAction,
  ProductBatchResult,
} from '../../../../core/api/api-models';

const productsPath = '/api/admin/products';

/** Reads and changes the products of the panel: the full list, and hiding or featuring one or several at once. */
@Injectable({ providedIn: 'root' })
export class ProductsApi {
  private readonly http = inject(HttpClient);

  /**
   * Every product, discontinued ones included. The API answers all of them at once (about 1,000), so the panel
   * searches, filters and paginates on screen. Must be called where injection works.
   */
  allProducts(): HttpResourceRef<AdminProduct[]> {
    return httpResource<AdminProduct[]>(
      () => ({ url: productsPath, params: { IncludeDiscontinued: true } }),
      {
        defaultValue: [],
      },
    );
  }

  /** Takes a product out of the public catalog. */
  hide(productId: string): Promise<void> {
    return this.post(productId, 'hide');
  }

  /** Puts a hidden product back in the public catalog. */
  show(productId: string): Promise<void> {
    return this.post(productId, 'show');
  }

  /** Shows a product among the featured perfumes of the home page. */
  feature(productId: string): Promise<void> {
    return this.post(productId, 'feature');
  }

  /** Takes a product out of the featured perfumes. */
  unfeature(productId: string): Promise<void> {
    return this.post(productId, 'unfeature');
  }

  /**
   * Hides, shows, features or unfeatures several products in one request, all or none: when one is missing, nothing
   * changes and the API answers 404 with its position.
   */
  changeInBatch(
    productIds: readonly string[],
    action: ProductBatchAction,
  ): Promise<ProductBatchResult> {
    return firstValueFrom(
      this.http.post<ProductBatchResult>(`${productsPath}/batch`, { productIds, action }),
    );
  }

  private post(productId: string, action: string): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${productsPath}/${encodeURIComponent(productId)}/${action}`, null),
    );
  }
}
