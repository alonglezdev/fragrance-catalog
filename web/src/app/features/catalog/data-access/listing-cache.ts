import { Injectable } from '@angular/core';
import { CatalogPage, CatalogProductsQuery } from '../../../core/api/api-models';

/** How many listings are remembered; older ones are forgotten first. */
export const rememberedListings = 10;

/**
 * Listings the customer already saw in this visit. Going back to one shows it at once, so the browser can return to
 * the same perfume while fresh prices load.
 */
@Injectable({ providedIn: 'root' })
export class ListingCache {
  private readonly pages = new Map<string, CatalogPage>();

  /** The listing seen for that query, if it is still remembered. */
  find(query: CatalogProductsQuery): CatalogPage | undefined {
    return this.pages.get(JSON.stringify(query));
  }

  /** Remembers the listing of a query. */
  remember(query: CatalogProductsQuery, page: CatalogPage): void {
    const key = JSON.stringify(query);
    this.pages.delete(key);
    this.pages.set(key, page);
    const [oldestKey] = this.pages.keys();
    if (this.pages.size > rememberedListings && oldestKey !== undefined) {
      this.pages.delete(oldestKey);
    }
  }
}
