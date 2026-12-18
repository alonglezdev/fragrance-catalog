import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import { provideAppLocale } from '../../../../core/config/locale';
import { AlertsPage } from './alerts-page.component';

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

  it('lists both kinds of alert with a link to each product', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush({
      lowProfit: [
        {
          productId: 'a',
          name: 'Khamrah',
          brandName: 'Lattafa',
          cost: 900,
          salePrice: 950,
          profit: 50,
        },
      ],
      costChanges: [
        {
          productId: 'b',
          name: 'Asad',
          brandName: 'Lattafa',
          previousCost: 400,
          currentCost: 450,
          changePercent: 12.5,
        },
      ],
    });
    await fixture.whenStable();

    const lowProfit = screen.getByRole('region', { name: /Ganancia baja/ });
    expect(
      within(lowProfit)
        .getByRole('link', { name: /Khamrah/ })
        .getAttribute('href'),
    ).toBe('/admin/productos?q=Khamrah');
    expect(within(lowProfit).getByText('$50')).toBeTruthy();
    const costChanges = screen.getByRole('region', { name: /Cambios de costo/ });
    expect(within(costChanges).getByRole('link', { name: /Asad/ }).getAttribute('href')).toBe(
      '/admin/productos?q=Asad',
    );
    expect(within(costChanges).getByText(/\+12\.5/)).toBeTruthy();
  });

  it('says so when there is nothing to watch', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/pricing/alerts').flush({ lowProfit: [], costChanges: [] });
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
