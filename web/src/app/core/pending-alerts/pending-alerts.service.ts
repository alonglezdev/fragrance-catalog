import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { PendingAlertsApi } from './pending-alerts.api';

const maxShownCount = 99;

/** The count as the navigation shows it: hidden at zero and "99+" past ninety-nine. */
export function pendingAlertsBadgeText(count: number | null): string | null {
  if (!count) {
    return null;
  }
  return count > maxShownCount ? `${maxShownCount}+` : String(count);
}

/** What a screen reader adds after "Alertas" while some are still to review. */
export function pendingAlertsScreenReaderText(count: number | null): string | null {
  return count ? `, ${count} sin revisar` : null;
}

/**
 * How many pricing alerts nobody has reviewed, for the counter of the navigation. It reads the count when the panel opens
 * and every time the tab comes back into view, and takes the count the API answers after a review, so the counter drops
 * right away. A failed read keeps the last count: the counter is a hint, and the alert list says the truth.
 */
@Injectable({ providedIn: 'root' })
export class PendingAlertsService {
  private readonly api = inject(PendingAlertsApi);
  private readonly document = inject(DOCUMENT);
  private readonly pendingCount = signal<number | null>(null);
  private isWatching = false;

  /** Alerts still to review, or null until the first read. */
  readonly count = this.pendingCount.asReadonly();

  /** Reads the count now and again whenever the tab comes back into view, until the caller is destroyed. */
  watch(destroyRef: DestroyRef): void {
    void this.refresh();
    if (this.isWatching) {
      return;
    }
    this.isWatching = true;
    const refreshWhenVisible = () => {
      if (this.document.visibilityState === 'visible') {
        void this.refresh();
      }
    };
    this.document.addEventListener('visibilitychange', refreshWhenVisible);
    destroyRef.onDestroy(() => {
      this.document.removeEventListener('visibilitychange', refreshWhenVisible);
      this.isWatching = false;
    });
  }

  /** Reads the count from the API. */
  async refresh(): Promise<void> {
    try {
      this.pendingCount.set((await this.api.count()).pendingCount);
    } catch {
      return;
    }
  }

  /** Takes the count the API answered after a review. */
  update(count: number): void {
    this.pendingCount.set(count);
  }
}
