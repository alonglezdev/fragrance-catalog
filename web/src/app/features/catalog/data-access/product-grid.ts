import { CatalogProduct } from '../../../core/api/api-models';

/** Where a grid of perfumes is shown, which decides how many columns it has at each width. */
export type ProductGridPlacement = 'fullWidth' | 'besideFilters';

/**
 * Columns of each grid of perfumes at each width. The loading placeholders use the same classes as the real grid, so
 * the page does not jump when the perfumes arrive.
 */
export const productGridClasses: Readonly<Record<ProductGridPlacement, string>> = {
  fullWidth: 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5',
  besideFilters: 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-5 xl:grid-cols-4',
};

/** Cards in the first row of a phone, the only photos visible on arrival there. */
export const priorityCardCount = 2;

/** A perfume in its place of the grid. */
export interface ProductCard {
  readonly product: CatalogProduct;
  readonly isPriority: boolean;
  /**
   * Identity of the card in a list that changes. A card that enters or leaves the first row is drawn again, because the
   * priority of a photo cannot change once it is on screen.
   */
  readonly key: string;
}

/** Places the perfumes in the grid. */
export function productCards(products: readonly CatalogProduct[]): ProductCard[] {
  return products.map((product, index) => {
    const isPriority = isPriorityCard(index);
    return { product, isPriority, key: `${product.slug}:${isPriority}` };
  });
}

/** Whether the card at this position is in the first row of a phone and its photo should load first. */
export function isPriorityCard(index: number): boolean {
  return index < priorityCardCount;
}
