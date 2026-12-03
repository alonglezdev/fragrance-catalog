import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { pricingConfiguration } from '../../../../../testing/pricing';
import { waitForRequest } from '../../../../../testing/wait-for-request';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { ToastService } from '../../../../core/toast/toast.service';
import { PricingStore } from './pricing.store';

const preview = { productCount: 900, changedCount: 2, changes: [] };
const ranges = [{ minCost: 0, maxCost: null, action: 'AddPercent' as const, value: 40 }];

describe('PricingStore', () => {
  let store: PricingStore;
  let backend: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        PricingStore,
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    store = TestBed.inject(PricingStore);
    backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend.expectOne('/api/admin/pricing').flush(pricingConfiguration());
    backend.expectOne('/api/admin/products').flush([]);
    await new Promise((resolve) => setTimeout(resolve));
  });

  it('shows the preview first and saves only after confirming it', async () => {
    const previewing = store.requestPreview({ kind: 'ranges', ranges });
    const previewRequest = await waitForRequest(backend, '/api/admin/pricing/preview');
    expect(previewRequest.request.body).toEqual({ ranges });
    backend.expectNone('/api/admin/pricing/ranges');
    previewRequest.flush(preview);
    await previewing;
    expect(store.preview()).toEqual(preview);

    const saving = store.confirmPreview();
    const saveRequest = await waitForRequest(backend, '/api/admin/pricing/ranges');
    expect(saveRequest.request.method).toBe('PUT');
    expect(saveRequest.request.body).toEqual(ranges);
    saveRequest.flush([]);

    expect(await saving).toBe(true);
    expect(store.preview()).toBeNull();
    expect(TestBed.inject(ToastService).toasts()[0]?.message).toBe('Guardaste los rangos.');
    (await waitForRequest(backend, '/api/admin/pricing')).flush(pricingConfiguration());
  });

  it('cannot save without a preview', async () => {
    expect(await store.confirmPreview()).toBe(false);

    backend.expectNone('/api/admin/pricing/ranges');
  });

  it('drops the change when the preview is cancelled', async () => {
    const previewing = store.requestPreview({ kind: 'ranges', ranges });
    (await waitForRequest(backend, '/api/admin/pricing/preview')).flush(preview);
    await previewing;

    store.cancelPreview();

    expect(await store.confirmPreview()).toBe(false);
    backend.expectNone('/api/admin/pricing/ranges');
  });

  it('keeps the errors of the preview in the form that proposed the change, with their rows', async () => {
    const previewing = store.requestPreview({ kind: 'ranges', ranges });
    (await waitForRequest(backend, '/api/admin/pricing/preview')).flush(
      {
        status: 400,
        errors: [
          { code: 'RangesHaveGap', value: null, position: null },
          { code: 'NegativeAmount', value: null, position: 2 },
        ],
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await previewing;

    expect(store.preview()).toBeNull();
    expect(store.errorsFor('ranges').map((error) => [error.code, error.position])).toEqual([
      ['RangesHaveGap', null],
      ['NegativeAmount', 2],
    ]);
    expect(store.errorsFor('settings')).toEqual([]);
  });
});
