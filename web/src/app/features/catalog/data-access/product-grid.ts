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

/**
 * Identity of a card in a list that changes. A card that enters or leaves the first row is drawn again, because the
 * priority of a photo cannot change once it is on screen.
 */
export function cardKey(slug: string, index: number): string {
  return `${slug}:${isPriorityCard(index)}`;
}

/** Whether the card at this position is in the first row of a phone and its photo should load first. */
export function isPriorityCard(index: number): boolean {
  return index < priorityCardCount;
}
