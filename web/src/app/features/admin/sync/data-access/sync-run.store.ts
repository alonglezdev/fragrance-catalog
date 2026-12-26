import { syncRunStatus } from '../../../../core/sync-outcome/sync-run-outcome';
import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { SyncRunError } from '../../../../core/api/api-models';
import { firstErrorMessage } from '../../../../core/errors/error-messages';
import {
  explainSyncFailure,
  isPerfumeError,
  SyncFailureExplanation,
  syncErrorMessages,
} from '../../../../core/errors/sync-error-messages';
import { adminProductsPath, productSearchParam } from '../../../../core/navigation/admin-links';
import { PerfumeIdentity } from '../../../../shared/util/perfume-text';
import {
  formatSyncDate,
  syncRunFactLabels,
  syncRunTitle,
  syncStageLabels,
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

/** A failure of the run as the page shows it: what happened, and the perfume or page it happened to. */
export interface SyncRunErrorView {
  /** What went wrong, in the administrator's language. */
  readonly message: string;
  /** The catalog perfume of the failed page, with the search that finds it in products, or null. */
  readonly perfume: {
    readonly product: PerfumeIdentity;
    readonly brandName: string;
    readonly queryParams: Readonly<Record<string, string>>;
  } | null;
  /** Supplier page of a perfume not yet in the catalog, or null when the perfume is already in it. */
  readonly pageUrl: string | null;
}

const runIdParam = 'runId';
const supplierPagePrefix = 'http';

const errorViewOf = (error: SyncRunError): SyncRunErrorView => {
  const product = error.product;
  return {
    message: syncErrorMessages[error.kind],
    perfume: product
      ? {
          product,
          brandName: product.brandName,
          queryParams: { [productSearchParam]: product.name },
        }
      : null,
    pageUrl: !product && error.url.startsWith(supplierPagePrefix) ? error.url : null,
  };
};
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
  /** Failed perfume pages, in the order they happened, explained for the administrator; the cause of the whole sync is in {@link failure}. */
  readonly errors = computed(() =>
    (this.detail.value()?.errors ?? []).filter(isPerfumeError).map(errorViewOf),
  );
  /** Address of the product list, where the perfume of an error is found. */
  readonly productsPath = adminProductsPath;
  /** Why the run failed and what to do, or null unless it failed. */
  readonly failure = computed<SyncFailureExplanation | null>(() => {
    const run = this.run();
    return run?.status === 'Failed' ? explainSyncFailure(run) : null;
  });
  /** Whether any perfume of the run failed. */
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
  /** How a sync that did not finish ended, with its color; null for any other, whose facts already say it. */
  readonly failedStatus = computed(() => {
    const run = this.run();
    return run?.status === 'Failed' ? syncRunStatus(run) : null;
  });
  /**
   * Dates, origin and the counts that are not zero. The last step only matters when the sync stopped at it, and how far
   * it got is already told by {@link failure}.
   */
  readonly facts = computed<SyncRunFact[]>(() => {
    const run = this.run();
    if (!run) {
      return [];
    }
    const counts = this.counts().filter((count) => count.value > 0);
    return [
      { label: labels.startedAt, value: formatSyncDate(run.startedAt) },
      {
        label: labels.finishedAt,
        value: run.finishedAt ? formatSyncDate(run.finishedAt) : labels.stillRunning,
      },
      { label: labels.trigger, value: syncTriggerLabels[run.trigger] },
      run.status === 'Failed'
        ? { label: labels.stage, value: run.stage ? syncStageLabels[run.stage] : labels.notStarted }
        : {
            label: labels.processed,
            value: labels.processedOf(run.processedProductCount, run.totalProductCount),
          },
      ...counts.map((count) => ({ label: count.label, value: String(count.value) })),
    ];
  });

  private readonly counts = computed(() => {
    const run = this.run();
    if (!run) {
      return [];
    }
    return [
      { label: labels.created, value: run.createdCount },
      {
        label: labels.priceChanged,
        value: run.priceChangedCount,
      },
      {
        label: labels.discontinued,
        value: run.discontinuedCount,
      },
      {
        label: labels.reactivated,
        value: run.reactivatedCount,
      },
    ];
  });

  /** Loads the run again. */
  retry(): void {
    this.detail.reload();
  }
}
