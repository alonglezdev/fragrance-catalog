import { computed, inject, Injectable } from '@angular/core';
import { DashboardApi } from './dashboard.api';

const syncOutcomeLabels = {
  Running: 'En curso',
  Succeeded: 'Terminó bien',
  Failed: 'Falló',
} as const;
const dateTimeFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** State of the summary of the panel. */
@Injectable()
export class DashboardStore {
  private readonly api = inject(DashboardApi);
  private readonly alerts = this.api.alerts();
  private readonly current = this.api.currentSync();
  private readonly latest = this.api.latestRuns();

  /** Products with a low profit or a big cost change, or null until they load. */
  readonly alertCount = computed(() => {
    const alerts = this.alerts.value();
    return alerts ? alerts.lowProfit.length + alerts.costChanges.length : null;
  });
  /** Whether the alerts are loading. */
  readonly isLoadingAlerts = computed(() => this.alerts.isLoading());
  /** Whether the alerts failed to load. */
  readonly hasAlertsError = computed(() => this.alerts.status() === 'error');

  /** Loads the alerts again. */
  retryAlerts(): void {
    this.alerts.reload();
  }

  /** Whether the sync state is loading. */
  readonly isLoadingSync = computed(() => this.current.isLoading() || this.latest.isLoading());
  /** Whether the sync state failed to load. */
  readonly hasSyncError = computed(
    () => this.current.status() === 'error' || this.latest.status() === 'error',
  );
  /** The sync in progress, or null. */
  readonly currentSync = computed(() => this.current.value() ?? null);
  /** Progress of the sync in progress, in whole percent. */
  readonly currentPercent = computed(() => Math.round(this.currentSync()?.percentComplete ?? 0));
  /** The last sync in words, or null when there has been none. */
  readonly latestSyncSummary = computed(() => {
    const run = this.latest.value()?.items[0];
    return run
      ? `${syncOutcomeLabels[run.status]} · ${dateTimeFormat.format(new Date(run.startedAt))}`
      : null;
  });

  /** Loads the state of the sync again. */
  retrySync(): void {
    this.current.reload();
    this.latest.reload();
  }
}
