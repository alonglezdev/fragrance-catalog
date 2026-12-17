import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, RouterOutlet } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { settle } from '../../../../../testing/settle';
import { syncRun } from '../../../../../testing/sync';
import { SyncRunError } from '../../../../core/api/api-models';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { SyncRunPage } from './sync-run-page.component';

const interruptedMessage = 'The sync was interrupted before it finished.';

describe('SyncRunPage', () => {
  const renderPage = async (detail: object) => {
    const { fixture } = await render('<router-outlet />', {
      imports: [RouterOutlet],
      routes: [{ path: 'admin/sync/:runId', component: SyncRunPage }],
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    await TestBed.inject(Router).navigateByUrl('/admin/sync/run-1');
    TestBed.tick();
    TestBed.inject(HttpTestingController).expectOne('/api/admin/sync/runs/run-1').flush(detail);
    await settle(fixture);
  };

  const interrupted: SyncRunError = {
    kind: 'Interrupted',
    url: 'sync',
    message: interruptedMessage,
    product: null,
  };

  it('says why the sync failed, how far it got and what to do next, never the raw API text', async () => {
    await renderPage({
      run: syncRun({
        status: 'Failed',
        failureReason: 'Interrupted',
        processedProductCount: 275,
        errorCount: 1,
      }),
      errors: [interrupted],
    });

    expect(
      screen.getByText(
        'Se interrumpió: revisó 275 de 973 perfumes. No cambió ningún precio ni perfume.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('Vuelve a intentarlo con “Actualizar ahora”.')).toBeTruthy();
    expect(screen.queryByText(interruptedMessage)).toBeNull();
    expect(screen.queryByText('sync')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Errores (1)' })).toBeTruthy();
  });

  it('links the perfume of a failed page to its search in products', async () => {
    await renderPage({
      run: syncRun({ errorCount: 2 }),
      errors: [
        {
          kind: 'ProductPageUnavailable',
          url: 'https://magnaperfumes.com/khamrah/',
          message: 'Could not download https://magnaperfumes.com/khamrah/: 503',
          product: { id: 'p-1', name: 'Khamrah EDP 100ml', brandName: 'Lattafa' },
        },
        {
          kind: 'ProductPageUnreadable',
          url: 'https://magnaperfumes.com/nuevo/',
          message: 'No schema.org Product with offers.',
          product: null,
        },
      ],
    });

    const link = screen.getByRole('link', { name: 'Ver Lattafa Khamrah EDP 100ml en productos' });
    expect(link.getAttribute('href')).toBe('/admin/productos?q=Khamrah%20EDP%20100ml');
    expect(
      screen.getByText('La página de este perfume no respondió en el catálogo de origen.'),
    ).toBeTruthy();
    expect(screen.getByText('https://magnaperfumes.com/nuevo/')).toBeTruthy();
    expect(screen.queryByText('https://magnaperfumes.com/khamrah/')).toBeNull();
    expect(screen.queryByText(/Could not download/)).toBeNull();
  });

  it('shows no failure summary for a sync that finished well', async () => {
    await renderPage({ run: syncRun(), errors: [] });

    expect(screen.queryByRole('region', { name: 'Por qué falló' })).toBeNull();
    expect(screen.getByText('Esta actualización no tuvo errores.')).toBeTruthy();
  });
});
