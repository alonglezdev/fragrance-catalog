import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { syncRun } from '../../../../../testing/sync';
import { DashboardPage } from './dashboard-page.component';

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

describe('DashboardPage', () => {
  const renderPage = async (
    schedule: object,
    lastRun = syncRun({ startedAt: daysAgo(5), finishedAt: daysAgo(5) }),
  ) => {
    const result = await render(DashboardPage, {
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend.expectOne('/api/admin/pricing/alerts').flush({ lowProfit: [], costChanges: [] });
    backend
      .expectOne('/api/admin/sync/current')
      .flush(null, { status: 204, statusText: 'No Content' });
    backend
      .expectOne((request) => request.url === '/api/admin/sync/runs')
      .flush({
        items: [lastRun],
        totalCount: 1,
        page: 1,
        pageSize: 1,
        totalPages: 1,
      });
    backend.expectOne('/api/admin/sync/schedule').flush(schedule);
    await result.fixture.whenStable();
    return result;
  };

  it('warns that the daily sync is off and links to the settings to switch it on', async () => {
    await renderPage({ isDailySyncOn: false, dailySyncTime: '04:00:00', nextRunAt: null });

    expect(screen.getByText('Actualización diaria apagada · Última hace 5 días')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Encenderla en Ajustes' }).getAttribute('href')).toBe(
      '/admin/ajustes',
    );
  });

  it('says when the next daily sync runs while it is on', async () => {
    await renderPage({
      isDailySyncOn: true,
      dailySyncTime: '04:00:00',
      nextRunAt: '2026-12-18T10:00:00Z',
    });

    expect(screen.getByText(/^Próxima actualización: .*04:00$/)).toBeTruthy();
    expect(screen.queryByText(/Actualización diaria apagada/)).toBeNull();
  });
  it('names how the last update ended, as the history does', async () => {
    await renderPage(
      { isDailySyncOn: true, dailySyncTime: '04:00:00', nextRunAt: null },
      syncRun({ status: 'Failed', failureReason: 'Interrupted', errorCount: 1 }),
    );

    expect(screen.getByText(/Interrumpida ·/)).toBeTruthy();
  });
});
