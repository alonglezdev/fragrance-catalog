import { CurrentSync, SyncRun } from '../app/core/api/api-models';

export function runningSync(overrides: Partial<CurrentSync> = {}): CurrentSync {
  return {
    status: 'Running',
    runId: 'run-1',
    stage: 'DownloadingProducts',
    totalProductCount: 1000,
    processedProductCount: 250,
    errorCount: 3,
    percentComplete: 25,
    startedAt: '2026-12-02T09:00:00Z',
    estimatedRemainingSeconds: 240,
    ...overrides,
  };
}

export function syncRun(overrides: Partial<SyncRun> = {}): SyncRun {
  return {
    id: 'run-1',
    startedAt: '2026-12-02T09:00:00Z',
    finishedAt: '2026-12-02T09:20:00Z',
    trigger: 'Manual',
    status: 'Succeeded',
    createdCount: 0,
    priceChangedCount: 0,
    discontinuedCount: 0,
    reactivatedCount: 0,
    errorCount: 0,
    stage: 'ApplyingChanges',
    totalProductCount: 973,
    processedProductCount: 973,
    failureReason: null,
    ...overrides,
  };
}

let visibility: DocumentVisibilityState = 'visible';

export function setTabVisibility(state: DocumentVisibilityState): void {
  visibility = state;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
  document.dispatchEvent(new Event('visibilitychange'));
}
