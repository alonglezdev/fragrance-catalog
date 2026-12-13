import { IMAGE_LOADER } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen, fireEvent, within } from '@testing-library/angular';
import { apiErrorInterceptor } from '../../../core/http/api-error.interceptor';
import { cdnImageLoader } from '../../../shared/util/cdn-image-loader';
import { ProductListPage } from './product-list-page.component';

const emptyPage = { items: [], totalCount: 0, page: 1, pageSize: 24, totalPages: 0 };

describe('ProductListPage', () => {
  const renderPage = async (whatsAppUrl: string | null = null, { areBrandsDown = false } = {}) => {
    const result = await render(ProductListPage, {
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: IMAGE_LOADER, useValue: cdnImageLoader },
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend
      .match('/api/catalog/brands')
      .forEach((request) =>
        areBrandsDown
          ? request.flush('down', { status: 503, statusText: 'Service Unavailable' })
          : request.flush([]),
      );
    backend
      .match('/api/catalog/store')
      .forEach((request) =>
        request.flush({ storeName: 'Tienda', hasWhatsApp: whatsAppUrl !== null, whatsAppUrl }),
      );
    return { ...result, backend };
  };

  const productsRequest = (backend: HttpTestingController) =>
    backend.expectOne((request) => request.url === '/api/catalog/products');

  it('says nothing matched when the page comes back empty', async () => {
    const { backend, fixture } = await renderPage();

    productsRequest(backend).flush(emptyPage);
    await fixture.whenStable();

    expect(await screen.findByRole('heading', { name: 'No encontramos perfumes' })).toBeTruthy();
  });

  it('offers WhatsApp when nothing matched and the store has a number', async () => {
    const { backend, fixture } = await renderPage('https://wa.me/523312345678');
    productsRequest(backend).flush(emptyPage);
    await fixture.whenStable();

    const link = await screen.findByRole('link', {
      name: '¿No encuentras tu perfume? Escríbenos',
    });

    expect(link.getAttribute('href')).toBe('https://wa.me/523312345678');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('does not offer WhatsApp when the store has no number', async () => {
    const { backend, fixture } = await renderPage();
    productsRequest(backend).flush(emptyPage);
    await fixture.whenStable();

    await screen.findByRole('heading', { name: 'No encontramos perfumes' });
    expect(screen.queryByRole('link', { name: /Escríbenos/ })).toBeNull();
  });

  it('shows the error and loads again when the customer retries', async () => {
    const { backend, fixture } = await renderPage();
    productsRequest(backend).flush('down', { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(
      await screen.findByRole('heading', { name: 'No pudimos cargar los perfumes' }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    TestBed.tick();
    productsRequest(backend).flush(emptyPage);
    await fixture.whenStable();

    expect(await screen.findByRole('heading', { name: 'No encontramos perfumes' })).toBeTruthy();
  });

  it('says the store failed, not the connection, when the server answers with an error', async () => {
    const { backend, fixture } = await renderPage();
    productsRequest(backend).flush('down', { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();

    expect(
      await screen.findByText(
        'Tuvimos un problema de nuestro lado. Inténtalo de nuevo en un momento.',
      ),
    ).toBeTruthy();
  });

  it('asks to check the connection when the request never reached the store', async () => {
    const { backend, fixture } = await renderPage();
    productsRequest(backend).error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(await screen.findByText('Revisa tu conexión e inténtalo de nuevo.')).toBeTruthy();
  });

  it('closes the filters with a button that says how many perfumes they found', async () => {
    const { backend, fixture } = await renderPage();
    productsRequest(backend).flush({ ...emptyPage, totalCount: 39, totalPages: 2 });
    await fixture.whenStable();

    fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
    const dialog = await screen.findByRole('dialog', { name: 'Filtros' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Ver 39 perfumes' }));
    await fixture.whenStable();

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows the perfumes even when the brands fail to load', async () => {
    const { backend, fixture } = await renderPage(null, { areBrandsDown: true });
    productsRequest(backend).flush(emptyPage);
    await fixture.whenStable();

    expect(await screen.findByRole('heading', { name: 'No encontramos perfumes' })).toBeTruthy();
  });

  it('shows placeholders while the perfumes load', async () => {
    await renderPage();

    expect(screen.getByRole('status').textContent).toContain('Cargando perfumes');
  });
});
