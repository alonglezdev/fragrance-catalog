import { IMAGE_LOADER } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { CatalogProduct, PopularBrand } from '../../../core/api/api-models';
import { cdnImageLoader } from '../../../shared/util/cdn-image-loader';
import { HomePage } from './home-page.component';

const perfume = (slug: string, displayName: string): CatalogProduct => ({
  slug,
  name: displayName,
  displayName,
  brandName: 'Lattafa',
  brandSlug: 'lattafa',
  gender: 'Unisex',
  sizeMl: 100,
  isGiftSet: false,
  pieceCount: null,
  pieces: [],
  compareAtPrice: null,
  price: 1197.9,
  isOnSale: false,
  mainImageUrl: null,
  whatsAppUrl: null,
});

const khamrah = perfume('khamrah', 'Khamrah EDP');
const asad = perfume('asad', 'Asad EDP');
const sauvage = perfume('sauvage', 'Sauvage Parfum');
const brand: PopularBrand = { slug: 'lattafa', name: 'Lattafa', productCount: 39 };

const page = (items: CatalogProduct[], totalCount = items.length) => ({
  items,
  totalCount,
  page: 1,
  pageSize: 8,
  totalPages: 1,
});

interface HomeData {
  readonly offers?: CatalogProduct[] | 'down';
  readonly offerCount?: number;
  readonly featured?: CatalogProduct[] | 'down';
  readonly newArrivals?: CatalogProduct[] | 'down';
  readonly catalog?: CatalogProduct[] | 'down' | 'offline';
  readonly brands?: PopularBrand[];
  readonly whatsAppUrl?: string | null;
}

const down = { status: 503, statusText: 'Service Unavailable' };

const flushCatalog = (request: TestRequest, catalog: CatalogProduct[] | 'down' | 'offline') => {
  if (catalog === 'offline') {
    request.error(new ProgressEvent('error'));
  } else if (catalog === 'down') {
    request.flush('down', down);
  } else {
    request.flush(page(catalog, 973));
  }
};

const settle = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve));
  TestBed.tick();
};

describe('HomePage', () => {
  const renderPage = async ({
    offers = [],
    offerCount,
    featured = [],
    newArrivals = [],
    catalog = [sauvage],
    brands = [brand],
    whatsAppUrl = null,
  }: HomeData = {}) => {
    const result = await render(HomePage, {
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: IMAGE_LOADER, useValue: cdnImageLoader },
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend
      .match('/api/catalog/store')
      .forEach((request) =>
        request.flush({ storeName: 'Tienda', hasWhatsApp: whatsAppUrl !== null, whatsAppUrl }),
      );
    const offersRequest = backend.expectOne(
      (request) => request.url === '/api/catalog/products' && request.params.has('IsOnSaleOnly'),
    );
    if (offers === 'down') {
      offersRequest.flush('down', down);
    } else {
      offersRequest.flush(page(offers, offerCount));
    }
    const featuredRequest = backend.expectOne('/api/catalog/products/featured');
    if (featured === 'down') {
      featuredRequest.flush('down', down);
    } else {
      featuredRequest.flush(featured);
    }
    const newArrivalsRequest = backend.expectOne('/api/catalog/products/new');
    if (newArrivals === 'down') {
      newArrivalsRequest.flush('down', down);
    } else {
      newArrivalsRequest.flush(newArrivals);
    }
    backend.expectOne('/api/catalog/brands/popular').flush(brands);
    await settle();
    backend
      .match(
        (request) =>
          request.url === '/api/catalog/products' &&
          request.params.get('Sort') === 'PriceDescending',
      )
      .forEach((request) => flushCatalog(request, catalog));
    await result.fixture.whenStable();
    return { ...result, backend };
  };

  it('shows the catalog row on a first load, when no perfume is new yet', async () => {
    await renderPage();

    expect(screen.getByRole('heading', { name: 'Explora el catálogo' })).toBeTruthy();
    expect(screen.getByText('Sauvage Parfum')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver los 973 perfumes' }).getAttribute('href')).toBe(
      '/perfumes?orden=precio-desc',
    );
    expect(screen.queryByRole('heading', { name: 'Recién llegados' })).toBeNull();
  });

  it('shows the new arrivals instead of the catalog when there are some', async () => {
    await renderPage({ newArrivals: [khamrah] });

    expect(screen.getByRole('heading', { name: 'Recién llegados' })).toBeTruthy();
    expect(screen.getByText('Khamrah EDP')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Explora el catálogo' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Ver los 973 perfumes' }).getAttribute('href')).toBe(
      '/perfumes',
    );
  });

  it('falls back to the catalog when the new arrivals fail', async () => {
    await renderPage({ newArrivals: 'down' });

    expect(screen.getByRole('heading', { name: 'Explora el catálogo' })).toBeTruthy();
    expect(screen.getByText('Sauvage Parfum')).toBeTruthy();
  });

  it('leaves out the offers and the featured rows when they are empty', async () => {
    await renderPage();

    expect(screen.queryByRole('heading', { name: 'Ofertas' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Destacados' })).toBeNull();
  });

  it('shows the offers first, then the featured perfumes, then the discovery row', async () => {
    await renderPage({ offers: [khamrah], featured: [asad], newArrivals: [sauvage] });

    const titles = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent?.trim());

    expect(titles.slice(0, 3)).toEqual(['Ofertas', 'Destacados', 'Recién llegados']);
  });

  it('shows the offers row with a single perfume and no link when that is every offer', async () => {
    await renderPage({ offers: [khamrah] });

    expect(screen.getByRole('heading', { name: 'Ofertas' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver todas las ofertas' })).toBeNull();
  });

  it('links to every offer when there are more than the row shows', async () => {
    await renderPage({ offers: [khamrah], offerCount: 12 });

    expect(screen.getByRole('link', { name: 'Ver todas las ofertas' }).getAttribute('href')).toBe(
      '/perfumes?oferta=si',
    );
  });

  it('does not repeat in the featured row a perfume the offers row already shows', async () => {
    await renderPage({ offers: [khamrah], featured: [khamrah] });

    expect(screen.queryByRole('heading', { name: 'Destacados' })).toBeNull();
    expect(screen.getAllByText('Khamrah EDP')).toHaveLength(1);
  });

  it('leaves out the offers and the featured rows when they fail, and keeps the rest', async () => {
    await renderPage({ offers: 'down', featured: 'down' });

    expect(screen.queryByRole('heading', { name: 'Ofertas' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Destacados' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'No pudimos cargar estos perfumes' })).toBeNull();
    expect(screen.getByText('Sauvage Parfum')).toBeTruthy();
  });

  it('leaves out the discovery row only when the catalog has no perfume at all', async () => {
    await renderPage({ catalog: [] });

    expect(screen.queryByRole('heading', { name: 'Explora el catálogo' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Marcas populares' })).toBeTruthy();
  });

  it('lists the popular brands with their count and a link to every brand', async () => {
    await renderPage();

    expect(screen.getByRole('link', { name: 'Lattafa 39 perfumes' }).getAttribute('href')).toBe(
      '/perfumes?marca=lattafa',
    );
    expect(screen.getByRole('link', { name: 'Ver todas las marcas' }).getAttribute('href')).toBe(
      '/marcas',
    );
  });

  it('invites to write on WhatsApp only when the store has a number', async () => {
    await renderPage({ whatsAppUrl: 'https://wa.me/523312345678' });

    const link = screen.getByRole('link', {
      name: 'Escríbenos por WhatsApp (abre en otra pestaña)',
    });

    expect(screen.getByRole('heading', { name: '¿Buscas algo que no ves?' })).toBeTruthy();
    expect(link.getAttribute('href')).toBe('https://wa.me/523312345678');
  });

  it('tells how to buy in one line under the heading, without the store facts', async () => {
    await renderPage({ whatsAppUrl: 'https://wa.me/523312345678' });

    expect(screen.getByRole('heading', { level: 1, name: 'Perfumes originales' })).toBeTruthy();
    expect(screen.getByText('Pídelo por WhatsApp y te lo enviamos a todo México.')).toBeTruthy();
    expect(screen.queryByText(/Originales garantizados/)).toBeNull();
  });

  it('offers one way into the whole catalog under the heading, not the categories', async () => {
    await renderPage();

    expect(screen.getByRole('link', { name: 'Ver todos los perfumes' }).getAttribute('href')).toBe(
      '/perfumes',
    );
    expect(screen.queryByRole('link', { name: 'Dama' })).toBeNull();
  });

  it('does not promise WhatsApp under the heading when the store has no number', async () => {
    await renderPage();

    expect(screen.queryByText(/Pídelo por WhatsApp/)).toBeNull();
    expect(screen.getByText('Te lo enviamos a todo México.')).toBeTruthy();
  });

  it('does not invite to write when the store has no number', async () => {
    await renderPage();

    expect(screen.queryByRole('heading', { name: '¿Buscas algo que no ves?' })).toBeNull();
  });

  it('asks to check the connection only when the request never reached the store', async () => {
    await renderPage({ newArrivals: 'down', catalog: 'offline' });

    expect(screen.getByText('Revisa tu conexión e inténtalo de nuevo.')).toBeTruthy();
  });

  it('shows one error when every row fails and loads them all again on retry', async () => {
    const { backend, fixture } = await renderPage({
      offers: 'down',
      featured: 'down',
      newArrivals: 'down',
      catalog: 'down',
    });
    expect(
      screen.getAllByRole('heading', { name: 'No pudimos cargar estos perfumes' }),
    ).toHaveLength(1);
    expect(
      screen.getByText('Tuvimos un problema de nuestro lado. Inténtalo de nuevo en un momento.'),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'No pudimos cargar estos perfumes' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    TestBed.tick();
    backend.expectOne((request) => request.params.has('IsOnSaleOnly')).flush(page([asad]));
    backend.expectOne('/api/catalog/products/featured').flush([]);
    backend.expectOne('/api/catalog/products/new').flush([khamrah]);
    await settle();
    backend
      .match((request) => request.params.get('Sort') === 'PriceDescending')
      .forEach((request) => request.flush(page([sauvage], 973)));
    await fixture.whenStable();

    expect(screen.getByText('Khamrah EDP')).toBeTruthy();
    expect(screen.getByText('Asad EDP')).toBeTruthy();
  });
});
