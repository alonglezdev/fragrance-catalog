import { CurrentSync } from '../app/core/api/api-models';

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

let visibility: DocumentVisibilityState = 'visible';

export function setTabVisibility(state: DocumentVisibilityState): void {
  visibility = state;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
  document.dispatchEvent(new Event('visibilitychange'));
}
