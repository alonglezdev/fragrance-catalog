import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { fireEvent, render, screen, within } from '@testing-library/angular';
import { CostChangeAlert, LowProfitAlert, PricingAlerts } from '../../../../core/api/api-models';
import { SessionService } from '../../../../core/auth/session.service';
import { provideAppLocale } from '../../../../core/config/locale';
import { PendingAlertsService } from '../../../../core/pending-alerts/pending-alerts.service';
import { ToastService } from '../../../../core/toast/toast.service';
import { AlertsPage } from './alerts-page.component';

const lowProfitAlert = (overrides: Partial<LowProfitAlert> = {}): LowProfitAlert => ({
  productId: 'a',
  name: 'Khamrah EDP 100ml',
  displayName: 'Khamrah EDP',
  brandName: 'Lattafa',
  sizeMl: 100,
  gender: 'Unisex',
  pieceCount: null,
  cost: 900,
  salePrice: 950,
  profit: 50,
  isLowProfit: true,
  appliedRuleType: 'ProductRule',
  appliedRuleId: 'rule-1',
  review: null,
  ...overrides,
});

const costChangeAlert = (overrides: Partial<CostChangeAlert> = {}): CostChangeAlert => ({
  productId: 'b',
  name: 'Asad EDP 100ml',
  displayName: 'Asad EDP',
  brandName: 'Lattafa',
  sizeMl: 100,
  gender: 'Unisex',
  pieceCount: null,
  previousCost: 400,
  currentCost: 450,
  changePercent: 12.5,
  salePrice: 430,
  profit: -20,
  isLowProfit: true,
  appliedRuleType: 'BaseRange',
  appliedRuleId: null,
  review: null,
  ...overrides,
});

const alertsOf = (lowProfit: LowProfitAlert[], costChanges: CostChangeAlert[]): PricingAlerts => ({
  lowProfit,
  costChanges,
  pendingCount: [...lowProfit, ...costChanges].filter((alert) => alert.review === null).length,
  minProfit: 100,
  costChangeAlertPercent: 15,
});

describe('AlertsPage', () => {
  const renderPage = async () => {
    const result = await render(AlertsPage, {
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppLocale(),
      ],
    });
    TestBed.tick();
    return { ...result, backend: TestBed.inject(HttpTestingController) };
  };

  it('shows each alert with its cost, its price and what it earns or loses', async () => {
    const { backend, fixture } = await renderPage();

    backend
      .expectOne('/api/admin/pricing/alerts')
      .flush(alertsOf([lowProfitAlert()], [costChangeAlert()]));
    await fixture.whenStable();

    const lowProfit = screen.getByRole('region', { name: /Ganancia baja/ });
    expect(within(lowProfit).getByRole('heading', { name: 'Khamrah EDP' })).toBeTruthy();
    expect(within(lowProfit).getByText('Ganas $50').className).toContain('text-warning');
    const costChanges = screen.getByRole('region', { name: /Cambios de costo/ });
    expect(within(costChanges).getByText(/\$400 a \$450/)).toBeTruthy();
    expect(within(costChanges).getByText('+13%')).toBeTruthy();
    expect(within(costChanges).getByText('$430')).toBeTruthy();
    expect(within(costChanges).getByText('Pierdes $20').className).toContain('text-danger');
  });

  it('lists the perfumes sold at a loss in their own group above the low profit ones', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush(
      alertsOf(
        [
          lowProfitAlert(),
          lowProfitAlert({
            productId: 'c',
            displayName: '212 Heroes EDP',
            cost: 1525,
            salePrice: 1,
            profit: -1524,
          }),
        ],
        [],
      ),
    );
    await fixture.whenStable();

    const regions = screen
      .getAllByRole('region')
      .map((region) => region.getAttribute('aria-labelledby'));
    expect(regions.slice(0, 2)).toEqual(['con-perdida', 'ganancia-baja']);
    const losses = screen.getByRole('region', { name: /Con pérdida/ });
    expect(within(losses).getByRole('heading', { name: '212 Heroes EDP' })).toBeTruthy();
    expect(within(losses).getByText('Pierdes $1,524').className).toContain('text-danger');
    const lowProfit = screen.getByRole('region', { name: /Ganancia baja/ });
    expect(within(lowProfit).queryByRole('heading', { name: '212 Heroes EDP' })).toBeNull();
    expect(screen.getByText('2 alertas sin revisar')).toBeTruthy();
  });

  it('leaves out the loss group when no perfume sells below its cost', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([lowProfitAlert()], []));
    await fixture.whenStable();

    expect(screen.queryByRole('region', { name: /Con pérdida/ })).toBeNull();
  });

  it('says the thresholds of each list with the figures configured in Precios', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([], []));
    await fixture.whenStable();

    expect(screen.getByText('menos de $100')).toBeTruthy();
    expect(screen.getByText('más de 15% en la última actualización')).toBeTruthy();
  });

  it('links an alert to the exception that sets its price', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([lowProfitAlert()], []));
    await fixture.whenStable();

    const link = screen.getByRole('link', { name: 'Editar excepción: Khamrah EDP 100 ml Unisex' });
    expect(link.getAttribute('href')).toBe('/admin/precios/excepciones/rule-1');
    expect(screen.queryByRole('link', { name: /Ver en Productos/ })).toBeNull();
  });

  it('offers a new exception and the perfume in Productos when the general profit sets the price', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([], [costChangeAlert()]));
    await fixture.whenStable();

    expect(
      screen
        .getByRole('link', { name: 'Crear excepción: Asad EDP 100 ml Unisex' })
        .getAttribute('href'),
    ).toBe('/admin/precios/excepciones/nueva?perfume=b');
    expect(
      screen
        .getByRole('link', { name: 'Ver en Productos: Asad EDP 100 ml Unisex' })
        .getAttribute('href'),
    ).toBe('/admin/productos?q=Asad%20EDP%20100ml');
  });

  it('names once the brand exception that several alerts share, with one link to edit it', async () => {
    const { backend, fixture } = await renderPage();
    const ofBrand = { appliedRuleType: 'BrandRule', appliedRuleId: 'rule-9', brandName: 'Rasasi' };

    backend.expectOne('/api/admin/pricing/alerts').flush(
      alertsOf(
        [
          lowProfitAlert({
            ...ofBrand,
            productId: 'x',
            displayName: 'Hawas EDP',
          } as LowProfitAlert),
          lowProfitAlert({
            ...ofBrand,
            productId: 'y',
            displayName: 'Hawas Ice',
          } as LowProfitAlert),
        ],
        [],
      ),
    );
    await fixture.whenStable();

    expect(screen.getByRole('heading', { name: 'Excepción de Rasasi: 2 perfumes' })).toBeTruthy();
    const links = screen.getAllByRole('link', { name: /Editar excepción/ });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/admin/precios/excepciones/rule-9',
    ]);
    expect(screen.getAllByRole('button', { name: /Ya lo revisé/ })).toHaveLength(2);
  });

  it('lists the first five alerts of a kind and the rest with "Ver más"', async () => {
    const { backend, fixture } = await renderPage();
    const alerts = Array.from({ length: 7 }, (_, index) =>
      lowProfitAlert({ productId: `p${index}`, displayName: `Perfume ${index}` }),
    );

    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf(alerts, []));
    await fixture.whenStable();
    expect(screen.getAllByRole('button', { name: /Ya lo revisé/ })).toHaveLength(5);

    fireEvent.click(screen.getByRole('button', { name: 'Ver 2 más: Ganancia baja' }));
    await fixture.whenStable();

    expect(screen.getAllByRole('button', { name: /Ya lo revisé/ })).toHaveLength(7);
    expect(screen.queryByRole('button', { name: /Ver \d+ más/ })).toBeNull();
  });

  it('moves an alert to the reviewed ones under the name of who reviewed it', async () => {
    const { backend, fixture } = await renderPage();
    vi.spyOn(TestBed.inject(SessionService), 'name').mockReturnValue('Nelly');
    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([lowProfitAlert()], []));
    await fixture.whenStable();
    expect(screen.getByText('1 alerta sin revisar')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: 'Ya lo revisé: Khamrah EDP 100 ml Unisex' }),
    );
    const request = backend.expectOne('/api/admin/pricing/alerts/reviews');
    expect(request.request.body).toEqual({ alerts: [{ productId: 'a', kind: 'LowProfit' }] });
    request.flush({ pendingCount: 0 });
    await fixture.whenStable();

    expect(await screen.findByText('Sin alertas por revisar')).toBeTruthy();
    expect(screen.getByText('Ya revisaste todas las alertas de ganancia baja.')).toBeTruthy();
    expect(screen.getByText('Revisadas (1)')).toBeTruthy();
    expect(screen.getByText(/^Revisada por Nelly, \d+ \w+$/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Marcar todas como revisadas' })).toBeNull();
  });

  it('offers to undo a review, which takes it back in the API and shows the alert pending again', async () => {
    const { backend, fixture } = await renderPage();
    const toasts = TestBed.inject(ToastService);
    const pendingAlerts = TestBed.inject(PendingAlertsService);
    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([lowProfitAlert()], []));
    await fixture.whenStable();
    fireEvent.click(
      screen.getByRole('button', { name: 'Ya lo revisé: Khamrah EDP 100 ml Unisex' }),
    );
    backend.expectOne('/api/admin/pricing/alerts/reviews').flush({ pendingCount: 0 });
    await screen.findByText('Revisadas (1)');
    const reviewToast = toasts.toasts().at(-1);
    expect(reviewToast?.actionLabel).toBe('Deshacer');

    toasts.runAction(reviewToast?.id ?? 0);
    const undo = backend.expectOne('/api/admin/pricing/alerts/reviews/undo');
    expect(undo.request.body).toEqual({ alerts: [{ productId: 'a', kind: 'LowProfit' }] });
    undo.flush({ pendingCount: 1 });

    expect(
      await screen.findByRole('button', { name: 'Ya lo revisé: Khamrah EDP 100 ml Unisex' }),
    ).toBeTruthy();
    expect(screen.getByText('1 alerta sin revisar')).toBeTruthy();
    expect(screen.queryByText(/Revisadas/)).toBeNull();
    expect(pendingAlerts.count()).toBe(1);
    expect(toasts.toasts().at(-1)?.message).toBe('Listo, la alerta vuelve a estar sin revisar.');
  });

  it('marks every pending alert of both lists at once', async () => {
    const { backend, fixture } = await renderPage();
    backend
      .expectOne('/api/admin/pricing/alerts')
      .flush(alertsOf([lowProfitAlert()], [costChangeAlert()]));
    await fixture.whenStable();

    fireEvent.click(screen.getByRole('button', { name: 'Marcar todas como revisadas' }));
    const request = backend.expectOne('/api/admin/pricing/alerts/reviews');
    expect(request.request.body).toEqual({
      alerts: [
        { productId: 'a', kind: 'LowProfit' },
        { productId: 'b', kind: 'CostChange' },
      ],
    });
    request.flush({ pendingCount: 0 });
    await fixture.whenStable();

    expect(await screen.findAllByText('Revisadas (1)')).toHaveLength(2);
  });

  it('lowers the counter of the navigation to the count the API answers', async () => {
    const { backend, fixture } = await renderPage();
    const pendingAlerts = TestBed.inject(PendingAlertsService);
    pendingAlerts.update(2);
    backend
      .expectOne('/api/admin/pricing/alerts')
      .flush(alertsOf([lowProfitAlert()], [costChangeAlert()]));
    await fixture.whenStable();

    fireEvent.click(screen.getByRole('button', { name: 'Ya lo revisé: Asad EDP 100 ml Unisex' }));
    backend.expectOne('/api/admin/pricing/alerts/reviews').flush({ pendingCount: 1 });
    await screen.findByText('1 alerta sin revisar');

    expect(pendingAlerts.count()).toBe(1);
  });

  it('keeps the alert pending when the review fails', async () => {
    const { backend, fixture } = await renderPage();
    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([lowProfitAlert()], []));
    await fixture.whenStable();

    fireEvent.click(
      screen.getByRole('button', { name: 'Ya lo revisé: Khamrah EDP 100 ml Unisex' }),
    );
    backend
      .expectOne('/api/admin/pricing/alerts/reviews')
      .flush(
        { errors: [{ code: 'AlertNotFound', value: 'a', position: 0 }] },
        { status: 404, statusText: 'Not Found' },
      );
    await fixture.whenStable();

    expect(
      screen.getByRole('button', { name: 'Ya lo revisé: Khamrah EDP 100 ml Unisex' }),
    ).toBeTruthy();
    expect(screen.queryByText(/Revisadas/)).toBeNull();
  });

  it('shows reviewed alerts folded, with who reviewed them', async () => {
    const { backend, fixture } = await renderPage();

    backend
      .expectOne('/api/admin/pricing/alerts')
      .flush(
        alertsOf(
          [lowProfitAlert({ review: { reviewedBy: 'Nelly', reviewedAt: '2026-12-17T18:00:00Z' } })],
          [],
        ),
      );
    await fixture.whenStable();

    expect(screen.getByText('Revisadas (1)')).toBeTruthy();
    expect(screen.getByText('Revisada por Nelly, 17 dic')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Ya lo revisé/ })).toBeNull();
  });

  it('says so when there is nothing to watch', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush(alertsOf([], []));
    await fixture.whenStable();

    expect(screen.getByText('Todos los perfumes dejan la ganancia mínima.')).toBeTruthy();
    expect(screen.getByText('Ningún costo cambió de más en la última actualización.')).toBeTruthy();
  });

  it('offers to try again when the alerts fail to load', async () => {
    const { backend, fixture } = await renderPage();

    backend
      .expectOne('/api/admin/pricing/alerts')
      .flush('down', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(screen.getByRole('heading', { name: 'No pudimos cargar las alertas' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeTruthy();
  });
});
