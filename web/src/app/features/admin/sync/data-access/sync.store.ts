import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  EMPTY,
  exhaustMap,
  fromEvent,
  map,
  Observable,
  of,
  startWith,
  switchMap,
  timer,
} from 'rxjs';
import { CurrentSync } from '../../../../core/api/api-models';
import { adminSyncRunPath } from '../../../../core/navigation/admin-links';
import { firstErrorMessage } from '../../../../core/errors/error-messages';
import { ToastService } from '../../../../core/toast/toast.service';
import {
  SyncScheduleNotice,
  syncScheduleNotice,
} from '../../../../core/sync-schedule/sync-schedule-notice';
import { SyncScheduleApi } from '../../../../core/sync-schedule/sync-schedule.api';
import { syncEndedNotice, syncToastLabels } from './sync-labels';
import { SyncApi } from './sync.api';

/** Pause between two checks of the sync in progress. */
export const syncPollIntervalMs = 3000;

/** Runs per page of the history. */
export const syncRunsPageSize = 10;

const queuedSync: CurrentSync = {
  status: 'Queued',
  runId: null,
  stage: null,
  totalProductCount: null,
  processedProductCount: null,
  errorCount: null,
  percentComplete: null,
  startedAt: null,
  estimatedRemainingSeconds: null,
};

/**
 * State of the sync page. The sync in progress is checked every 3 seconds only while there is one queued or running
 * and the tab is visible; checking stops when it ends, when the page closes or the tab is hidden, and when it
 * ends the history reloads and a toast says how it ended.
 */
@Injectable()
export class SyncStore {
  private readonly api = inject(SyncApi);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly currentSync = signal<CurrentSync | null>(null);
  private readonly hasCheckedCurrent = signal(false);
  private readonly isStartingNow = signal(false);
  private readonly historyPage = signal(1);
  private readonly runPage = this.api.runs(this.historyPage, syncRunsPageSize);
  private readonly schedule = inject(SyncScheduleApi).schedule();

  /** The sync queued or running, or null. */
  readonly current = this.currentSync.asReadonly();
  /** Whether a sync is queued or running. */
  readonly isActive = computed(() => this.currentSync() !== null);
  /** Whether "Actualizar ahora" can be used: nothing is queued, running or being started. */
  readonly canStart = computed(
    () => this.hasCheckedCurrent() && !this.isActive() && !this.isStartingNow(),
  );
  /** Whether the start request is on its way. */
  readonly isStarting = this.isStartingNow.asReadonly();
  /** Page of the history on screen. */
  readonly page = this.historyPage.asReadonly();
  /** Runs of that page. */
  readonly runs = computed(() => this.runPage.value()?.items ?? []);
  /** Pages of the history. */
  readonly totalPages = computed(() => this.runPage.value()?.totalPages ?? 0);
  /** Whether the history is loading. */
  readonly isLoadingRuns = computed(() => this.runPage.isLoading() && !this.runPage.hasValue());
  /** Message of a failed history load, or null. */
  readonly runsErrorMessage = computed(() => {
    const error = this.runPage.error();
    return error ? firstErrorMessage(error) : null;
  });

  /** Whether the daily sync runs and when, or a warning that it is off with the age of the last sync that finished; null until known. */
  readonly scheduleNotice = computed<SyncScheduleNotice | null>(() => {
    const schedule = this.schedule.value();
    return schedule ? syncScheduleNotice(schedule, new Date()) : null;
  });

  constructor() {
    this.pollWhileActive()
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((current) => this.applyCurrent(current));
    this.checkCurrent();
  }

  /** Queues a sync. A second press while it starts does nothing; a 409 explains that one is already in progress. */
  async start(): Promise<void> {
    if (!this.canStart()) {
      return;
    }
    this.isStartingNow.set(true);
    try {
      await this.api.start();
      this.currentSync.set(queuedSync);
      this.toastService.success(syncToastLabels.queued);
    } catch (error: unknown) {
      this.toastService.error(firstErrorMessage(error));
      this.checkCurrent();
    } finally {
      this.isStartingNow.set(false);
    }
  }

  /** Shows another page of the history. */
  goToPage(page: number): void {
    this.historyPage.set(page);
  }

  /** Loads the history again. */
  retryRuns(): void {
    this.runPage.reload();
  }

  private checkCurrent(): void {
    this.api
      .current()
      .pipe(catchError(() => of(this.currentSync())))
      .subscribe((current) => {
        this.hasCheckedCurrent.set(true);
        this.applyCurrent(current);
      });
  }

  private applyCurrent(current: CurrentSync | null): void {
    const previous = this.currentSync();
    this.currentSync.set(current);
    if (previous !== null && current === null) {
      this.runPage.reload();
      this.schedule.reload();
      this.announceEnd(previous.runId);
    }
  }

  private announceEnd(followedRunId: string | null): void {
    this.api
      .latestRun()
      .pipe(catchError(() => of(null)))
      .subscribe((run) => {
        const isFollowedRun = followedRunId === null || run?.id === followedRunId;
        if (!run || !isFollowedRun || run.status === 'Running') {
          this.toastService.show({ message: syncToastLabels.ended });
          return;
        }
        this.toastService.show({
          ...syncEndedNotice(run),
          action: {
            label: syncToastLabels.showDetail,
            run: () => void this.router.navigateByUrl(adminSyncRunPath(run.id)),
          },
        });
      });
  }

  private pollWhileActive(): Observable<CurrentSync | null> {
    const isTabVisible = fromEvent(this.document, 'visibilitychange').pipe(
      startWith(null),
      map(() => this.document.visibilityState !== 'hidden'),
    );
    return combineLatest([isTabVisible, toObservable(this.isActive)]).pipe(
      map(([isVisible, isActive]) => isVisible && isActive),
      distinctUntilChanged(),
      switchMap((shouldPoll) =>
        shouldPoll
          ? timer(syncPollIntervalMs, syncPollIntervalMs).pipe(
              exhaustMap(() => this.api.current().pipe(catchError(() => EMPTY))),
            )
          : EMPTY,
      ),
    );
  }
}
