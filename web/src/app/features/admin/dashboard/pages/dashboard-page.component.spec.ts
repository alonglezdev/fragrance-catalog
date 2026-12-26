import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import { CurrentSync, Dashboard } from '../../../../core/api/api-models';
import { provideAppLocale } from '../../../../core/config/locale';
import { runningSync, syncRun } from '../../../../../testing/sync';
import { DashboardPage } from './dashboard-page.component';

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const allClear = (overrides: Partial<Dashboard> = {}): Dashboard => ({
  lossProducts: { count: 0, examples: [] },
  scheduledLossExceptions: [],
  endingExceptions: { count: 0, examples: [] },
  unreviewedAlerts: { count: 0, examples: [], remainingCount: 0 },
  latestRun: syncRun({ startedAt: '2026-12-17T10:00:00Z', finishedAt: '2026-12-17T10:20:00Z' }),
  schedule: {
    isDailySyncOn: true,
    dailySyncTime: '04:00:00',
    nextRunAt: daysAgo(-1),
    lastSucceededAt: daysAgo(1),
  },
  ...overrides,
});

const withPendings = (): Dashboard =>
  allClear({
    lossProducts: {
      count: 5,
      examples: [
        {
          productId: 'p1',
          name: 'Khamrah EDP 100ml',
          displayName: 'Khamrah EDP',
          sizeMl: 100,
          gender: 'Men',
          pieceCount: null,
          profit: -120,
          appliedRuleType: 'ProductRule',
          appliedRuleId: 'rule-1',
        },
        {
          productId: 'p2',
          name: 'Asad EDP 100ml',
          displayName: 'Asad EDP',
          sizeMl: 100,
          gender: 'Men',
          pieceCount: null,
          profit: -40,
          appliedRuleType: 'BaseRange',
          appliedRuleId: null,
        },
      ],
    },
    scheduledLossExceptions: [
      {
        ruleId: 'rule-2',
        scope: 'Brand',
        targetName: 'Lattafa',
        targetSizeMl: null,
        targetGender: null,
        targetPieceCount: null,
        startsAt: '2026-12-20T06:00:00Z',
        lossProductCount: 4,
      },
    ],
    endingExceptions: {
      count: 1,
      examples: [
        {
          ruleId: 'rule-3',
          scope: 'Brand',
          targetName: 'Afnan',
          targetSizeMl: null,
          targetGender: null,
          targetPieceCount: null,
          endsAt: '2026-12-21T06:00:00Z',
        },
      ],
    },
    unreviewedAlerts: {
      count: 6,
      examples: [
        {
          productId: 'p3',
          kind: 'CostChange',
          name: 'Yara EDP 100ml',
          displayName: 'Yara',
          sizeMl: 100,
          gender: 'Men',
          pieceCount: null,
          profit: 200,
          changePercent: 16.4,
          appliedRuleType: 'BaseRange',
          appliedRuleId: null,
        },
      ],
      remainingCount: 4,
    },
    latestRun: syncRun({
      id: 'run-9',
      status: 'Failed',
      failureReason: 'Interrupted',
      processedProductCount: 275,
    }),
    schedule: {
      isDailySyncOn: false,
      dailySyncTime: '04:00:00',
      nextRunAt: null,
      lastSucceededAt: daysAgo(19),
    },
  });

describe('DashboardPage', () => {
  const renderPage = async (dashboard: Dashboard | null, current: CurrentSync | null = null) => {
    const result = await render(DashboardPage, {
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppLocale(),
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    const request = backend.expectOne('/api/admin/dashboard');
    if (dashboard) {
      request.flush(dashboard);
    } else {
      request.flush('down', { status: 500, statusText: 'Server Error' });
    }
    if (current) {
      backend.expectOne('/api/admin/sync/current').flush(current);
    } else {
      backend
        .expectOne('/api/admin/sync/current')
        .flush(null, { status: 204, statusText: 'No Content' });
    }
    await result.fixture.whenStable();
    return result;
  };

  const itemTitles = () =>
    screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent?.trim());

  it('lists what needs attention, most urgent first', async () => {
    await renderPage(withPendings());

    expect(itemTitles()).toEqual([
      '5 perfumes se venden con pérdida',
      '1 oferta programada va a dar pérdida',
      'La última actualización se interrumpió',
      'La actualización diaria está apagada',
      '1 excepción termina en los próximos 7 días',
      '6 alertas sin revisar',
    ]);
  });

  it('links each loss to the exception that sets its price, or to the perfume in Productos', async () => {
    await renderPage(withPendings());

    expect(
      screen
        .getByRole('link', { name: 'Khamrah EDP 100 ml Caballero pierdes $120' })
        .getAttribute('href'),
    ).toBe('/admin/precios/excepciones/rule-1');
    expect(
      screen
        .getByRole('link', { name: 'Asad EDP 100 ml Caballero pierdes $40' })
        .getAttribute('href'),
    ).toBe('/admin/productos?q=Asad%20EDP%20100ml');
    expect(screen.getByRole('link', { name: 'Ver en Productos' }).getAttribute('href')).toBe(
      '/admin/productos?mostrar=con-perdida',
    );
  });

  it('writes money lost in the danger color and any other note without color', async () => {
    await renderPage(withPendings());

    expect(screen.getByText('pierdes $120').parentElement?.className).toContain('text-danger');
    expect(screen.getByText('costo +16%').parentElement?.className).not.toContain('text-danger');
  });

  it('tells a failed update once, as a pending item with how far it got', async () => {
    await renderPage(withPendings());

    expect(screen.getByText('Revisó 275 de 973 perfumes')).toBeTruthy();
    expect(screen.getByText('Última finalizada hace 19 días')).toBeTruthy();
    expect(screen.queryByText(/^Última actualización:/)).toBeNull();
  });

  it('leads each other pending item to the place that deals with it', async () => {
    await renderPage(withPendings());

    expect(screen.getByRole('link', { name: 'Editar excepción' }).getAttribute('href')).toBe(
      '/admin/precios/excepciones/rule-2',
    );
    expect(screen.getByRole('link', { name: 'Ver detalle' }).getAttribute('href')).toBe(
      '/admin/actualizaciones/run-9',
    );
    expect(screen.getByRole('link', { name: 'Encenderla en Ajustes' }).getAttribute('href')).toBe(
      '/admin/ajustes',
    );
    expect(screen.getByRole('link', { name: 'Afnan termina el 20 dic' }).getAttribute('href')).toBe(
      '/admin/precios/excepciones/rule-3',
    );
    expect(
      screen.getByRole('link', { name: 'Yara 100 ml Caballero costo +16%' }).getAttribute('href'),
    ).toBe('/admin/productos?q=Yara%20EDP%20100ml');
    expect(screen.getByRole('link', { name: 'Ir a Alertas' }).getAttribute('href')).toBe(
      '/admin/alertas',
    );
  });

  it('says all is in order when nothing needs attention, with the last and next update', async () => {
    await renderPage(allClear());

    expect(screen.getByRole('heading', { name: 'Todo en orden' })).toBeTruthy();
    expect(screen.getByText('Sin pérdidas, alertas ni excepciones por terminar.')).toBeTruthy();
    expect(screen.queryByRole('list', { name: /Pendientes/ })).toBeNull();
    expect(screen.getByText(/^Última actualización: 17 dic/)).toBeTruthy();
    expect(screen.getByText(/^Próxima actualización: /)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver actualizaciones' }).getAttribute('href')).toBe(
      '/admin/actualizaciones',
    );
  });

  it('shows the progress of the update running now', async () => {
    await renderPage(allClear(), runningSync({ percentComplete: 40 }));

    expect(
      screen
        .getByRole('progressbar', { name: 'Avance de la actualización' })
        .getAttribute('aria-valuenow'),
    ).toBe('40');
    expect(screen.getByText('Actualizando: 40 %')).toBeTruthy();
  });

  it('lists alerts only by count when their perfumes are already shown as losses', async () => {
    await renderPage(allClear({ unreviewedAlerts: { count: 2, examples: [], remainingCount: 0 } }));

    const item = screen
      .getByRole('heading', { name: '2 alertas sin revisar' })
      .closest('app-attention-item');
    expect(item).toBeTruthy();
    expect(
      within(item as HTMLElement)
        .getAllByRole('link')
        .map((link) => link.textContent?.trim()),
    ).toEqual(['Ir a Alertas']);
  });

  it('offers to try again when the summary fails to load', async () => {
    await renderPage(null);

    expect(screen.getByRole('heading', { name: 'No pudimos cargar el resumen' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeTruthy();
  });
});
