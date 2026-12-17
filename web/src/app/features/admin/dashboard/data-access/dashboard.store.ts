import { computed, inject, Injectable } from '@angular/core';
import {
  SyncScheduleNotice,
  syncScheduleNotice,
} from '../../../../core/sync-schedule/sync-schedule-notice';
import { SyncScheduleApi } from '../../../../core/sync-schedule/sync-schedule.api';
import { latestSyncLabel } from './dashboard-labels';
import { DashboardApi } from './dashboard.api';

/** State of the summary of the panel. */
@Injectable()
export class DashboardStore {
  private readonly api = inject(DashboardApi);
  private readonly alerts = this.api.alerts();
  private readonly current = this.api.currentSync();
  private readonly latest = this.api.latestRuns();
  private readonly schedule = inject(SyncScheduleApi).schedule();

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
    return run ? latestSyncLabel(run.status, run.startedAt) : null;
  });

  /** Whether the daily sync runs and when, or a warning that it is off with the age of the last sync; null until known. */
  readonly scheduleNotice = computed<SyncScheduleNotice | null>(() => {
    const schedule = this.schedule.value();
    const latestRuns = this.latest.value();
    if (!schedule || !latestRuns) {
      return null;
    }
    const lastRun = latestRuns.items[0];
    return syncScheduleNotice(
      schedule,
      lastRun ? (lastRun.finishedAt ?? lastRun.startedAt) : null,
      new Date(),
    );
  });

  /** Loads the state of the sync again. */
  retrySync(): void {
    this.current.reload();
    this.latest.reload();
    this.schedule.reload();
  }
}
