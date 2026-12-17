import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { pricingConfiguration, pricingRule } from '../../../../../testing/pricing';
import { waitForRequest } from '../../../../../testing/wait-for-request';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { ToastService } from '../../../../core/toast/toast.service';
import { PricingChange } from './pricing-change';
import { PricingStore } from './pricing.store';

const preview = { productCount: 900, changedCount: 2, lossCount: 0, totalLoss: 0, changes: [] };
const settings = pricingConfiguration().settings;
const ranges = [{ minCost: 0, maxCost: null, action: 'AddPercent' as const, value: 40 }];
const general: PricingChange = { kind: 'general', settings, ranges };

describe('PricingStore', () => {
  let store: PricingStore;
  let backend: HttpTestingController;

  const flushReloads = async (): Promise<void> => {
    (await waitForRequest(backend, '/api/admin/pricing')).flush(pricingConfiguration());
    (await waitForRequest(backend, '/api/admin/products')).flush([]);
  };

  const openReview = async (change: PricingChange): Promise<void> => {
    const reviewing = store.requestReview(change);
    (await waitForRequest(backend, '/api/admin/pricing/preview')).flush(preview);
    await reviewing;
  };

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
    backend.expectOne('/api/admin/brands').flush([]);
    await new Promise((resolve) => setTimeout(resolve));
  });

  it('opens the review with the preview of the change and saves only from there', async () => {
    const reviewing = store.requestReview(general);
    const previewRequest = await waitForRequest(backend, '/api/admin/pricing/preview');
    expect(previewRequest.request.body).toEqual({ settings, ranges });
    backend.expectNone('/api/admin/pricing/general');
    previewRequest.flush(preview);
    await reviewing;
    expect(store.review()?.preview).toEqual(preview);

    const saving = store.saveReview();
    const saveRequest = await waitForRequest(backend, '/api/admin/pricing/general');
    expect(saveRequest.request.method).toBe('PUT');
    expect(saveRequest.request.body).toEqual({ settings, ranges });
    saveRequest.flush({ settings, ranges: [] });
    backend.expectNone('/api/admin/pricing/ranges');
    backend.expectNone('/api/admin/settings/pricing');

    expect(await saving).toBe(true);
    expect(store.review()).toBeNull();
    expect(TestBed.inject(ToastService).toasts()[0]?.message).toBe(
      'Guardaste la ganancia general.',
    );
    await flushReloads();
  });

  it('previews and saves the general profit by percent without touching the ranges', async () => {
    const byPercent: PricingChange = { kind: 'general', settings, ranges: null };

    const reviewing = store.requestReview(byPercent);
    const previewRequest = await waitForRequest(backend, '/api/admin/pricing/preview');
    expect(previewRequest.request.body).toEqual({ settings });
    previewRequest.flush(preview);
    await reviewing;
    const saving = store.saveReview();
    const saveRequest = await waitForRequest(backend, '/api/admin/pricing/general');

    expect(saveRequest.request.body).toEqual({ settings });
    saveRequest.flush({ settings, ranges: [] });
    expect(await saving).toBe(true);
    await flushReloads();
  });

  it('cannot save without a review', async () => {
    expect(await store.saveReview()).toBe(false);

    backend.expectNone('/api/admin/pricing/general');
    backend.expectNone('/api/admin/pricing/rules');
  });

  it('saves nothing after leaving the review', async () => {
    await openReview(general);

    store.closeReview();

    expect(await store.saveReview()).toBe(false);
    backend.expectNone('/api/admin/pricing/general');
  });

  it('keeps the errors of the preview for the form, with their rows, and opens no review', async () => {
    const reviewing = store.requestReview(general);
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

    expect(await reviewing).toBe(false);
    expect(store.review()).toBeNull();
    expect(store.proposalErrors().map((error) => [error.code, error.position])).toEqual([
      ['RangesHaveGap', null],
      ['NegativeAmount', 2],
    ]);
  });

  it('keeps in the review every error of the general profit, settings and ranges, with their rows', async () => {
    await openReview(general);

    const saving = store.saveReview();
    (await waitForRequest(backend, '/api/admin/pricing/general')).flush(
      {
        status: 400,
        errors: [
          { code: 'NegativeMinProfit', value: '-1', position: null },
          { code: 'NegativeAmount', value: '-1', position: 0 },
        ],
      },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(await saving).toBe(false);
    expect(store.review()?.change.kind).toBe('general');
    expect(store.saveErrors().map((error) => [error.code, error.position])).toEqual([
      ['NegativeMinProfit', null],
      ['NegativeAmount', 0],
    ]);
  });

  it('stays in the review with the message when saving fails', async () => {
    const rule = pricingRule();
    await openReview({ kind: 'removeRule', rule });

    const saving = store.saveReview();
    const deleteRequest = await waitForRequest(backend, '/api/admin/pricing/rules/rule-1');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(
      { status: 404, errors: [{ code: 'PricingRuleNotFound', value: null, position: null }] },
      { status: 404, statusText: 'Not Found' },
    );

    expect(await saving).toBe(false);
    expect(store.review()?.change.kind).toBe('removeRule');
    expect(store.saveErrors()).toHaveLength(1);
  });

  it('previews pausing and deleting an exception by its id', async () => {
    const rule = pricingRule();

    const pausing = store.requestReview({ kind: 'pauseRule', rule });
    const pauseRequest = await waitForRequest(backend, '/api/admin/pricing/preview');
    expect(pauseRequest.request.body).toEqual({
      ruleActivation: { ruleId: 'rule-1', isActive: false },
    });
    pauseRequest.flush(preview);
    await pausing;

    const removing = store.requestReview({ kind: 'removeRule', rule });
    const removalRequest = await waitForRequest(backend, '/api/admin/pricing/preview');
    expect(removalRequest.request.body).toEqual({ ruleRemoval: { ruleId: 'rule-1' } });
    removalRequest.flush(preview);
    await removing;
  });

  it('deletes a paused exception without a review, and never an active one', async () => {
    expect(await store.deletePausedRule(pricingRule({ isActive: true }))).toBe(false);
    backend.expectNone('/api/admin/pricing/rules/rule-1');

    const deleting = store.deletePausedRule(pricingRule({ isActive: false }));
    const request = await waitForRequest(backend, '/api/admin/pricing/rules/rule-1');
    expect(request.request.method).toBe('DELETE');
    request.flush(null);

    expect(await deleting).toBe(true);
    backend.expectNone('/api/admin/pricing/preview');
    await flushReloads();
  });
});
