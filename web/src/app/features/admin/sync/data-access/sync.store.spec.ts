import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SyncRun } from '../../../../core/api/api-models';
import { runningSync, setTabVisibility, syncRun } from '../../../../../testing/sync';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { ToastService } from '../../../../core/toast/toast.service';
import { syncPollIntervalMs, SyncStore } from './sync.store';

const currentUrl = '/api/admin/sync/current';
const isRunsRequest = (request: { url: string }) => request.url === '/api/admin/sync/runs';

describe('SyncStore polling', () => {
  let store: SyncStore;
  let backend: HttpTestingController;

  const answerNothingRunning = (request: TestRequest) =>
    request.flush(null, { status: 204, statusText: 'No Content' });

  beforeEach(() => {
    vi.useFakeTimers();
    setTabVisibility('visible');
    TestBed.configureTestingModule({
      providers: [
        SyncStore,
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    store = TestBed.inject(SyncStore);
    backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend
      .match(isRunsRequest)
      .forEach((request) =>
        request.flush({ items: [], totalCount: 0, page: 1, pageSize: 10, totalPages: 0 }),
      );
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
    setTabVisibility('visible');
  });

  const advance = (milliseconds: number) => {
    vi.advanceTimersByTime(milliseconds);
    TestBed.tick();
  };

  it('does not poll when nothing is running', () => {
    answerNothingRunning(backend.expectOne(currentUrl));
    TestBed.tick();

    advance(syncPollIntervalMs * 3);

    backend.expectNone(currentUrl);
    expect(store.canStart()).toBe(true);
  });

  it('polls every 3 seconds while a sync runs and stops when it ends', () => {
    backend.expectOne(currentUrl).flush(runningSync());
    TestBed.tick();
    expect(store.isActive()).toBe(true);
    expect(store.canStart()).toBe(false);

    advance(syncPollIntervalMs - 1);
    backend.expectNone(currentUrl);
    advance(1);
    backend.expectOne(currentUrl).flush(runningSync({ percentComplete: 60 }));
    expect(store.current()?.percentComplete).toBe(60);

    advance(syncPollIntervalMs);
    answerNothingRunning(backend.expectOne(currentUrl));
    TestBed.tick();

    expect(store.isActive()).toBe(false);
    const reloadedPageSizes = backend
      .match(isRunsRequest)
      .map((request) => request.request.params.get('PageSize'));
    expect(reloadedPageSizes.sort()).toEqual(['1', '10']);
    advance(syncPollIntervalMs * 3);
    backend.expectNone(currentUrl);
  });

  const endWith = (run: SyncRun | null) => {
    backend.expectOne(currentUrl).flush(runningSync());
    TestBed.tick();
    advance(syncPollIntervalMs);
    answerNothingRunning(backend.expectOne(currentUrl));
    TestBed.tick();
    backend
      .match((request) => isRunsRequest(request) && request.params.get('PageSize') === '1')
      .forEach((request) => request.flush({ items: run ? [run] : [] }));
    return TestBed.inject(ToastService).toasts().at(-1);
  };

  it('announces what a sync that finished changed', () => {
    const toast = endWith(syncRun({ createdCount: 19, priceChangedCount: 1429 }));

    expect(toast?.message).toBe('Actualización finalizada. 19 nuevos, 1,429 con otro costo.');
    expect(toast?.tone).toBe('success');
  });

  it.each([
    ['Interrupted', 'Actualización interrumpida.', 'error'],
    ['Cancelled', 'Actualización cancelada.', 'info'],
    ['Unexpected', 'Actualización fallida. Un error inesperado la detuvo.', 'error'],
  ] as const)('never announces a sync stopped by %s as finished', (failureReason, start, tone) => {
    const toast = endWith(syncRun({ status: 'Failed', failureReason, processedProductCount: 275 }));

    expect(toast?.message).toBe(
      `${start} Revisó 275 de 973 perfumes. No cambió ningún precio ni perfume.`,
    );
    expect(toast?.tone).toBe(tone);
    expect(toast?.actionLabel).toBe('Ver detalle');
  });

  it('does not guess how it ended when the history does not have that sync yet', () => {
    const toast = endWith(syncRun({ id: 'an-older-run' }));

    expect(toast?.message).toBe(
      'La actualización ya no está en curso. Mira cómo quedó en el historial.',
    );
  });

  it('pauses while the tab is hidden and resumes when it is back', () => {
    backend.expectOne(currentUrl).flush(runningSync());
    TestBed.tick();

    setTabVisibility('hidden');
    advance(syncPollIntervalMs * 5);
    backend.expectNone(currentUrl);

    setTabVisibility('visible');
    advance(syncPollIntervalMs);

    backend.expectOne(currentUrl).flush(runningSync());
  });

  it('stops polling when the page closes', () => {
    backend.expectOne(currentUrl).flush(runningSync());
    TestBed.tick();

    TestBed.resetTestingModule();
    vi.advanceTimersByTime(syncPollIntervalMs * 3);

    backend.expectNone(currentUrl);
  });
});
