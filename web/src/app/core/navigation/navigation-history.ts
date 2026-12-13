import { computed, Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, scan } from 'rxjs';

interface VisitedPages {
  readonly previous: string | null;
  readonly current: string | null;
  readonly lastByPath: ReadonlyMap<string, string>;
}

const noPagesVisited: VisitedPages = { previous: null, current: null, lastByPath: new Map() };

const pathOf = (url: string): string => url.split(/[?#]/)[0] ?? url;

/**
 * Remembers the page seen before the current one in this visit and the last address of each page, so a page can offer
 * to go back to another as it was, such as a perfume going back to the listing with its filters after several other
 * perfumes. Must be created before the navigation it should remember.
 */
@Injectable({ providedIn: 'root' })
export class NavigationHistory {
  private readonly visitedPages = toSignal(
    inject(Router).events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      scan(
        (pages: VisitedPages, url: string): VisitedPages => ({
          previous: pages.current,
          current: url,
          lastByPath: new Map(pages.lastByPath).set(pathOf(url), url),
        }),
        noPagesVisited,
      ),
    ),
    { initialValue: noPagesVisited },
  );

  /** Address of the page seen before the current one, or null when the visit started here. */
  readonly previousUrl = computed(() => this.visitedPages().previous);

  /**
   * Last address, with its query, seen in this visit for the page at `path`, or null when the visit has not
   * been there.
   */
  lastUrlOf(path: string): string | null {
    return this.visitedPages().lastByPath.get(path) ?? null;
  }
}
