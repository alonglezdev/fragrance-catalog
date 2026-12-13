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

/**
 * A row of perfumes on the home page: on a phone it scrolls sideways with each card a little under half the width, so
 * a third one peeks out; from a tablet up it becomes a grid of four columns. The padding of the sliding row keeps the
 * focus ring of a card inside it, since a row that scrolls also clips what sticks out above and below.
 */
export const shelfClasses = {
  track:
    '-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-2 no-scrollbar ' +
    'md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:p-0 lg:gap-5',
  item: 'w-5/12 shrink-0 snap-start md:w-auto',
  compactTrack: 'grid gap-3 md:grid-cols-2 lg:gap-5',
  compactItem: '',
} as const;

/**
 * Most perfumes a row lays out as wide horizontal cards instead of sliding ones; with so few, a sliding row or a grid
 * of four would look half loaded.
 */
export const compactShelfMaxCount = 2;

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
