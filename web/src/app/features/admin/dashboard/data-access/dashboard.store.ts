import { computed, inject, Injectable } from '@angular/core';
import { firstErrorMessage } from '../../../../core/errors/error-messages';
import { syncScheduleNotice } from '../../../../core/sync-schedule/sync-schedule-notice';
import { attentionItemsOf } from './attention-items';
import { runMomentText } from './dashboard-labels';
import { DashboardApi } from './dashboard.api';

/** State of the summary of the panel: the pending items, most urgent first, and the line about the updates. */
@Injectable()
export class DashboardStore {
  private readonly api = inject(DashboardApi);
  private readonly dashboard = this.api.dashboard();
  private readonly current = this.api.currentSync();

  /** Whether the summary is loading for the first time or again after an error. */
  readonly isLoading = computed(() => this.dashboard.isLoading() && !this.dashboard.hasValue());
  /** Message of a failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.dashboard.error();
    return error ? firstErrorMessage(error) : null;
  });
  /** What needs attention, most urgent first; empty when all is fine. */
  readonly items = computed(() => {
    const dashboard = this.dashboard.value();
    return dashboard ? attentionItemsOf(dashboard, new Date()) : [];
  });
  /** Whether any update has run, so the summary can say when there is none yet. */
  readonly hasRuns = computed(() => this.dashboard.value()?.latestRun != null);
  /** When the latest update started, or null without one or when it failed, which a pending item already says. */
  readonly latestRunText = computed(() => {
    const run = this.dashboard.value()?.latestRun;
    return run && run.status !== 'Failed' ? runMomentText(run) : null;
  });
  /** When the next daily update runs, or null while it is off, which a pending item already says. */
  readonly nextRunText = computed(() => {
    const dashboard = this.dashboard.value();
    if (!dashboard?.schedule.isDailySyncOn) {
      return null;
    }
    return syncScheduleNotice(dashboard.schedule, null, new Date()).title;
  });
  /** The sync queued or running, or null. */
  readonly currentSync = computed(() => this.current.value() ?? null);
  /** Progress of the sync in progress, in whole percent. */
  readonly currentPercent = computed(() => Math.round(this.currentSync()?.percentComplete ?? 0));

  /** Loads the summary again. */
  retry(): void {
    this.dashboard.reload();
    this.current.reload();
  }
}
