import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { firstErrorMessage } from '../../../../core/errors/error-messages';
import {
  formatSyncDate,
  syncRunFactLabels,
  syncRunTitle,
  syncStageLabels,
  syncStatusLabels,
  syncTriggerLabels,
} from './sync-labels';
import { SyncApi } from './sync.api';

/** A labelled value of the detail of a run. */
export interface SyncRunFact {
  /** What the value is. */
  readonly label: string;
  /** The value, ready to show. */
  readonly value: string;
}

const runIdParam = 'runId';
const labels = syncRunFactLabels;

/** State of the detail of one sync of the history, chosen by the address. */
@Injectable()
export class SyncRunStore {
  private readonly runId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get(runIdParam) ?? undefined)),
  );
  private readonly detail = inject(SyncApi).run(this.runId);

  /** The run, or null until it loads. */
  readonly run = computed(() => this.detail.value()?.run ?? null);
  /** Failed pages and steps, in the order they happened. */
  readonly errors = computed(() => this.detail.value()?.errors ?? []);
  /** Whether the run had any failure. */
  readonly hasErrors = computed(() => this.errors().length > 0);
  /** Whether the run is loading. */
  readonly isLoading = computed(() => this.detail.isLoading());
  /** Message of a failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.detail.error();
    return error ? firstErrorMessage(error) : null;
  });
  /** Heading of the page. */
  readonly title = computed(() => {
    const run = this.run();
    return syncRunTitle(run?.startedAt ?? null);
  });
  /** Outcome with its color, or null. */
  readonly status = computed(() => {
    const run = this.run();
    return run ? syncStatusLabels[run.status] : null;
  });
  /** Dates, origin, last step and counts of the run. */
  readonly facts = computed<SyncRunFact[]>(() => {
    const run = this.run();
    if (!run) {
      return [];
    }
    return [
      { label: labels.startedAt, value: formatSyncDate(run.startedAt) },
      {
        label: labels.finishedAt,
        value: run.finishedAt ? formatSyncDate(run.finishedAt) : labels.stillRunning,
      },
      { label: labels.trigger, value: syncTriggerLabels[run.trigger] },
      { label: labels.stage, value: run.stage ? syncStageLabels[run.stage] : labels.notStarted },
      {
        label: labels.processed,
        value: labels.processedOf(run.processedProductCount, run.totalProductCount),
      },
      { label: labels.created, value: String(run.createdCount) },
      { label: labels.priceChanged, value: String(run.priceChangedCount) },
      { label: labels.discontinued, value: String(run.discontinuedCount) },
      { label: labels.reactivated, value: String(run.reactivatedCount) },
      { label: labels.errors, value: String(run.errorCount) },
    ];
  });

  /** Loads the run again. */
  retry(): void {
    this.detail.reload();
  }
}
