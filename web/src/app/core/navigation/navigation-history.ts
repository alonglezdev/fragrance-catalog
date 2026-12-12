import { computed, Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, scan } from 'rxjs';

interface VisitedPages {
  readonly previous: string | null;
  readonly current: string | null;
}

const noPagesVisited: VisitedPages = { previous: null, current: null };

/**
 * Remembers the page seen before the current one in this visit, so a page can offer to go back to it as it was, such
 * as a perfume going back to the listing with its filters. Must be created before the navigation it should remember.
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
        }),
        noPagesVisited,
      ),
    ),
    { initialValue: noPagesVisited },
  );

  /** Address of the page seen before the current one, or null when the visit started here. */
  readonly previousUrl = computed(() => this.visitedPages().previous);
}
