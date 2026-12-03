/** A page number to show, or a gap between distant pages. */
export type PageItem =
  | { readonly kind: 'page'; readonly key: string; readonly page: number }
  | { readonly kind: 'gap'; readonly key: string };

const pagesAroundCurrent = 1;

/** Pages to show around the current one: always the first and the last, the neighbors of the current one, and gaps. */
export function pageWindow(currentPage: number, totalPages: number): PageItem[] {
  const shownPages = new Set([1, totalPages]);
  for (
    let page = currentPage - pagesAroundCurrent;
    page <= currentPage + pagesAroundCurrent;
    page++
  ) {
    shownPages.add(page);
  }
  const sortedPages = [...shownPages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
  return sortedPages.flatMap((page, index): PageItem[] => {
    const previousPage = sortedPages[index - 1];
    const hasGapBefore = previousPage !== undefined && page - previousPage > 1;
    const pageItem: PageItem = { kind: 'page', key: `page-${page}`, page };
    return hasGapBefore ? [{ kind: 'gap', key: `gap-${page}` }, pageItem] : [pageItem];
  });
}
