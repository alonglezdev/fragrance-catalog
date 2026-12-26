import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { fireEvent, render, screen, within } from '@testing-library/angular';
import { adminProduct } from '../../../../../testing/admin-products';
import { pricingConfiguration, pricingRule } from '../../../../../testing/pricing';
import { settle } from '../../../../../testing/settle';
import { waitForRequest } from '../../../../../testing/wait-for-request';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { PricingStore } from '../data-access/pricing.store';
import { PricingSummaryPage } from './pricing-summary-page.component';

const activeRule = pricingRule({
  id: 'active',
  scope: 'Brand',
  targetName: 'Rasasi',
  targetSizeMl: null,
  targetGender: null,
  action: 'AddPercent',
  value: 10,
  showAsOffer: true,
});
const pausedRule = pricingRule({
  id: 'paused',
  targetName: 'Khamrah EDP',
  action: 'FixedPrice',
  value: 1350,
  isActive: false,
});

describe('PricingSummaryPage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  const renderPage = async () => {
    const result = await render(PricingSummaryPage, {
      providers: [
        PricingStore,
        provideRouter([]),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend
      .expectOne('/api/admin/pricing')
      .flush(pricingConfiguration({ rules: [activeRule, pausedRule] }));
    backend.expectOne('/api/admin/products').flush([
      adminProduct({
        id: 'p-1',
        brandName: 'Rasasi',
        name: 'Hawas EDP 100ml Men',
        displayName: 'Hawas EDP',
        appliedRuleType: 'BrandRule',
        appliedRuleId: 'active',
      }),
    ]);
    backend.expectOne('/api/admin/brands').flush([]);
    await settle(result.fixture);
    return { ...result, backend };
  };

  const chooseInMenu = (targetName: string, action: string) => {
    fireEvent.click(
      screen.getByRole('button', { name: `Acciones de la excepción de ${targetName}` }),
    );
    fireEvent.click(screen.getByRole('menuitem', { name: action }));
  };

  it('sums up the general profit in plain words', async () => {
    await renderPage();

    expect(screen.getByText('Cuesta menos de $500')).toBeTruthy();
    expect(screen.getByText('Cuesta $1,000 o más')).toBeTruthy();
    expect(screen.getByText('Redondeo').nextElementSibling?.textContent).toBe(
      'Hacia arriba, a la decena',
    );
    expect(screen.getByText('Avisarme si gano menos de').nextElementSibling?.textContent).toBe(
      '$150',
    );
  });

  it('lists the active exceptions first and all of them with the other chip', async () => {
    const { fixture } = await renderPage();

    const active = screen.getByRole('button', { name: 'Activas (1)' });
    expect(active.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Lo que cuesta + 10%')).toBeTruthy();
    expect(screen.queryByText('Siempre se vende en $1,350')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Todas (2)' }));
    await settle(fixture);

    expect(screen.getByText('Siempre se vende en $1,350')).toBeTruthy();
    expect(screen.getByText('Pausada')).toBeTruthy();
  });

  it('tries a perfume and names the rule that set its price', async () => {
    const { fixture } = await renderPage();

    fireEvent.input(screen.getByLabelText('Buscar perfume'), { target: { value: 'hawas' } });
    await settle(fixture);
    fireEvent.click(screen.getByRole('button', { name: 'Rasasi Hawas EDP 100 ml Unisex' }));
    await settle(fixture);

    expect(screen.getByText('Hawas EDP')).toBeTruthy();
    expect(screen.getByText('Se calcula con excepción de Rasasi')).toBeTruthy();
    expect(screen.getByText('Se vende en')).toBeTruthy();
  });

  it('sends the removal of an active exception to the review before deleting it', async () => {
    const { backend, fixture } = await renderPage();

    chooseInMenu('Rasasi', 'Eliminar');
    const previewRequest = await waitForRequest(backend, '/api/admin/pricing/preview');
    expect(previewRequest.request.body).toEqual({ ruleRemoval: { ruleId: 'active' } });
    backend.expectNone('/api/admin/pricing/rules/active');
    previewRequest.flush({ productCount: 10, changedCount: 0, changes: [] });
    await settle(fixture);

    expect(screen.getByRole('heading', { name: 'Revisar cambios' })).toBeTruthy();
    expect(screen.getByText('Ningún precio cambia')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar excepción' }));
    const deleteRequest = await waitForRequest(backend, '/api/admin/pricing/rules/active');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(null);
  });

  it('only asks for confirmation to delete a paused exception', async () => {
    const { backend, fixture } = await renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Todas (2)' }));
    await settle(fixture);

    chooseInMenu('Khamrah EDP 100 ml Unisex', 'Eliminar');
    await settle(fixture);
    const dialog = screen.getByRole('dialog', { name: 'Eliminar excepción' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }));

    const deleteRequest = await waitForRequest(backend, '/api/admin/pricing/rules/paused');
    expect(deleteRequest.request.method).toBe('DELETE');
    backend.expectNone('/api/admin/pricing/preview');
    deleteRequest.flush(null);
  });

  it('pauses an exception through the review', async () => {
    const { backend, fixture } = await renderPage();

    chooseInMenu('Rasasi', 'Pausar');
    const previewRequest = await waitForRequest(backend, '/api/admin/pricing/preview');
    expect(previewRequest.request.body).toEqual({
      ruleActivation: { ruleId: 'active', isActive: false },
    });
    previewRequest.flush({ productCount: 10, changedCount: 0, changes: [] });
    await settle(fixture);

    expect(screen.getByRole('button', { name: 'Pausar excepción' })).toBeTruthy();
  });
});
