import { Location } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, RouterOutlet } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { pricingConfiguration } from '../../../../../testing/pricing';
import { settle } from '../../../../../testing/settle';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { UnsavedChangesService } from '../../../../core/unsaved-changes/unsaved-changes.service';
import { PricingStore } from '../data-access/pricing.store';
import { GeneralProfitPage } from './general-profit-page.component';

const generalProfitUrl = '/admin/precios/ganancia-general';
const samePrices = { productCount: 0, changedCount: 0, lossCount: 0, totalLoss: 0, changes: [] };

describe('GeneralProfitPage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  const renderPage = async (url = generalProfitUrl) => {
    const { fixture } = await render('<router-outlet />', {
      imports: [RouterOutlet],
      routes: [{ path: 'admin/precios/ganancia-general', component: GeneralProfitPage }],
      providers: [
        PricingStore,
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend.expectOne('/api/admin/pricing').flush(pricingConfiguration());
    backend.expectOne('/api/admin/products').flush([]);
    backend.expectOne('/api/admin/brands').flush([]);
    await settle(fixture);
    return { fixture, backend };
  };

  const goToReview = async (
    backend: HttpTestingController,
    fixture: Awaited<ReturnType<typeof renderPage>>['fixture'],
  ): Promise<void> => {
    fireEvent.input(screen.getByLabelText('Avisarme si gano menos de'), {
      target: { value: '180' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Revisar cambios' }));
    backend.expectOne('/api/admin/pricing/preview').flush(samePrices);
    await settle(fixture);
    await settle(fixture);
  };

  it('puts the review step in the URL', async () => {
    const { backend, fixture } = await renderPage();

    await goToReview(backend, fixture);

    expect(screen.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeTruthy();
    expect(TestBed.inject(Router).url).toBe(`${generalProfitUrl}?paso=revision`);
  });

  it('goes back to the form as it was written with the back button of the browser', async () => {
    const { backend, fixture } = await renderPage();
    await goToReview(backend, fixture);

    TestBed.inject(Location).back();
    await settle(fixture);
    await settle(fixture);

    expect(screen.queryByRole('heading', { name: 'Revisar cambios' })).toBeNull();
    expect(screen.getByLabelText('Avisarme si gano menos de')).toHaveProperty('value', '180');
    expect(TestBed.inject(Router).url).toBe(generalProfitUrl);
  });

  it('opens the form when the address of the review is opened without a change', async () => {
    const { fixture } = await renderPage(`${generalProfitUrl}?paso=revision`);
    await settle(fixture);

    expect(screen.getByRole('heading', { name: 'Ganancia general', level: 1 })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Revisar cambios' })).toBeNull();
    expect(TestBed.inject(Router).url).toBe(generalProfitUrl);
  });

  it('has no unsaved changes until a field differs from the saved general profit', async () => {
    const { fixture } = await renderPage();
    const unsavedChanges = TestBed.inject(UnsavedChangesService);
    expect(unsavedChanges.hasUnsavedChanges()).toBe(false);

    fireEvent.input(screen.getByLabelText('Avisarme si gano menos de'), {
      target: { value: '180' },
    });
    await settle(fixture);

    expect(unsavedChanges.hasUnsavedChanges()).toBe(true);
  });
});
