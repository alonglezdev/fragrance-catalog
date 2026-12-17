import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { fireEvent, render, screen, within } from '@testing-library/angular';
import { StoreInfo } from '../../core/api/api-models';
import { PublicHeaderComponent } from './public-header.component';

const storeWithoutWhatsApp: StoreInfo = {
  storeName: 'Tienda',
  hasWhatsApp: false,
  whatsAppUrl: null,
  whatsAppNumber: null,
  instagramUrl: null,
  facebookUrl: null,
  businessHours: null,
};

const renderHeader = async (storeInfo: StoreInfo = storeWithoutWhatsApp) => {
  const result = await render(PublicHeaderComponent, {
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([{ path: '**', children: [] }]),
    ],
  });
  TestBed.tick();
  TestBed.inject(HttpTestingController).expectOne('/api/catalog/store').flush(storeInfo);
  await result.fixture.whenStable();
  const router = TestBed.inject(Router);
  const goTo = async (url: string) => {
    await router.navigateByUrl(url);
    await result.fixture.whenStable();
  };
  return { ...result, router, goTo };
};

const categories = () => screen.queryByRole('navigation', { name: 'Categorías' });
const currentLinks = () =>
  within(categories()!)
    .getAllByRole('link')
    .filter((link) => link.getAttribute('aria-current') === 'page')
    .map((link) => link.textContent?.trim());

describe('PublicHeaderComponent', () => {
  it('links each category to the listing with its filter, and ends with the brands page', async () => {
    await renderHeader();

    const links = within(categories()!).getAllByRole('link');

    expect(links.map((link) => [link.textContent?.trim(), link.getAttribute('href')])).toEqual([
      ['Dama', '/perfumes?genero=dama'],
      ['Caballero', '/perfumes?genero=caballero'],
      ['Unisex', '/perfumes?genero=unisex'],
      ['Ofertas', '/perfumes?oferta=si'],
      ['Estuches', '/perfumes?estuche=si'],
      ['Marcas', '/marcas'],
    ]);
  });

  it('marks the category when it is the only filter, whatever the order', async () => {
    const { goTo } = await renderHeader();

    await goTo('/perfumes?genero=caballero&orden=precio-asc');

    expect(currentLinks()).toEqual(['Caballero']);
  });

  it('marks no category when the listing has more than one filter', async () => {
    const { goTo } = await renderHeader();

    await goTo('/perfumes?genero=dama&oferta=si');

    expect(currentLinks()).toEqual([]);
  });

  it('marks Marcas on the brands page', async () => {
    const { goTo } = await renderHeader();

    await goTo('/marcas');

    expect(currentLinks()).toEqual(['Marcas']);
  });

  it('hides the search on the listing, and the search and categories on a perfume', async () => {
    const { goTo } = await renderHeader();

    expect(screen.getByRole('searchbox', { name: 'Buscar perfumes' })).toBeTruthy();

    await goTo('/perfumes?marca=lattafa');
    expect(screen.queryByRole('searchbox', { name: 'Buscar perfumes' })).toBeNull();
    expect(categories()).toBeTruthy();

    await goTo('/perfumes/khamrah');
    expect(screen.queryByRole('searchbox', { name: 'Buscar perfumes' })).toBeNull();
    expect(categories()).toBeNull();
  });

  it('opens the listing with what the customer typed', async () => {
    const { router, fixture } = await renderHeader();
    const searchbox = screen.getByRole('searchbox', { name: 'Buscar perfumes' });

    fireEvent.input(searchbox, { target: { value: '  khamrah  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    await fixture.whenStable();

    expect(router.url).toBe('/perfumes?q=khamrah');
  });

  it('offers the WhatsApp chat only when the store has a number', async () => {
    await renderHeader({
      ...storeWithoutWhatsApp,
      hasWhatsApp: true,
      whatsAppUrl: 'https://wa.me/523312345678',
      whatsAppNumber: '523312345678',
    });

    const link = screen.getByRole('link', {
      name: 'Escríbenos por WhatsApp (abre en otra pestaña)',
    });

    expect(link.getAttribute('href')).toBe('https://wa.me/523312345678');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('names the home link "Inicio" while the store has no name', async () => {
    await renderHeader({ ...storeWithoutWhatsApp, storeName: '' });

    expect(screen.getByRole('link', { name: 'Inicio' }).getAttribute('href')).toBe('/');
  });

  it('leaves out the WhatsApp chat when the store has no number', async () => {
    await renderHeader();

    expect(screen.queryByRole('link', { name: /WhatsApp/ })).toBeNull();
  });
});
