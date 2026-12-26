import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { runningSync, syncRun } from '../../../../../testing/sync';
import { settle } from '../../../../../testing/settle';
import { waitForRequest } from '../../../../../testing/wait-for-request';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { ToastService } from '../../../../core/toast/toast.service';
import { SyncPage } from './sync-page.component';

const emptyHistory = { items: [], totalCount: 0, page: 1, pageSize: 10, totalPages: 0 };
const dailySyncOff = {
  isDailySyncOn: false,
  dailySyncTime: '04:00:00',
  nextRunAt: null,
  lastSucceededAt: null,
};
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

describe('SyncPage', () => {
  const renderPage = async (history: object = emptyHistory, schedule: object = dailySyncOff) => {
    const result = await render(SyncPage, {
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend
      .match((request) => request.url === '/api/admin/sync/runs')
      .forEach((request) => request.flush(history));
    backend.expectOne('/api/admin/sync/schedule').flush(schedule);
    return { ...result, backend };
  };

  const startButton = () =>
    screen.getByRole('button', { name: /Actualizar ahora/ }) as HTMLButtonElement;

  it('disables "Actualizar ahora" while a sync runs and shows its progress', async () => {
    const { backend, fixture } = await renderPage();

    backend.expectOne('/api/admin/sync/current').flush(runningSync());
    await fixture.whenStable();

    expect(startButton().disabled).toBe(true);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('25');
    expect(screen.getByText('Descargando productos')).toBeTruthy();
    expect(screen.getByText('250 de 1,000 productos')).toBeTruthy();
    expect(screen.getByText('Faltan unos 4 min.')).toBeTruthy();
  });

  it('sends a single start when pressed twice and explains a 409', async () => {
    const { backend, fixture } = await renderPage();
    backend
      .expectOne('/api/admin/sync/current')
      .flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();
    expect(startButton().disabled).toBe(false);

    fireEvent.click(startButton());
    fireEvent.click(startButton());
    const start = await waitForRequest(backend, '/api/admin/sync');
    expect(start.request.method).toBe('POST');
    expect(backend.match('/api/admin/sync')).toHaveLength(0);
    start.flush(
      { status: 409, errors: [{ code: 'SyncAlreadyRunning', value: null, position: null }] },
      { status: 409, statusText: 'Conflict' },
    );

    (await waitForRequest(backend, '/api/admin/sync/current')).flush(runningSync());
    await fixture.whenStable();
    expect(TestBed.inject(ToastService).toasts()[0]?.message).toBe(
      'Ya hay una actualización en curso. Espera a que termine.',
    );
    expect(startButton().disabled).toBe(true);
  });

  it('warns that the daily sync is off, with the age of the last sync that finished and a link to the settings', async () => {
    const history = {
      ...emptyHistory,
      items: [
        syncRun({
          startedAt: daysAgo(0),
          finishedAt: daysAgo(0),
          status: 'Failed',
          failureReason: 'Interrupted',
        }),
      ],
      totalCount: 1,
      totalPages: 1,
    };
    const { backend, fixture } = await renderPage(history, {
      ...dailySyncOff,
      lastSucceededAt: daysAgo(3),
    });
    backend
      .expectOne('/api/admin/sync/current')
      .flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();

    expect(screen.getByText('Actualización diaria apagada')).toBeTruthy();
    expect(screen.getByText('Última finalizada hace 3 días')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Encenderla en Ajustes' }).getAttribute('href')).toBe(
      '/admin/ajustes',
    );
  });

  it('says when the daily sync runs next while it is on', async () => {
    const tomorrowAtFour = '2026-12-18T10:00:00Z';
    const { backend, fixture } = await renderPage(emptyHistory, {
      isDailySyncOn: true,
      dailySyncTime: '04:00:00',
      nextRunAt: tomorrowAtFour,
      lastSucceededAt: null,
    });
    backend
      .expectOne('/api/admin/sync/current')
      .flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();

    expect(screen.getByText(/^Próxima actualización: .*4:00 a\.m\.$/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Encenderla en Ajustes' })).toBeNull();
  });

  it('follows the sync it just queued', async () => {
    const { backend, fixture } = await renderPage();
    backend
      .expectOne('/api/admin/sync/current')
      .flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();

    fireEvent.click(startButton());
    (await waitForRequest(backend, '/api/admin/sync')).flush(null, {
      status: 202,
      statusText: 'Accepted',
    });
    await settle(fixture);

    expect(screen.getByText('En cola: empezará en unos segundos.')).toBeTruthy();
    expect(startButton().disabled).toBe(true);
  });
});
