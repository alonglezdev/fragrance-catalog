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

describe('PublicHeaderComponent', () => {
  it('links each category to the listing with its filter in the address', async () => {
    await renderHeader();

    const links = within(categories()!).getAllByRole('link');

    expect(links.map((link) => [link.textContent?.trim(), link.getAttribute('href')])).toEqual([
      ['Dama', '/perfumes?genero=dama'],
      ['Caballero', '/perfumes?genero=caballero'],
      ['Unisex', '/perfumes?genero=unisex'],
      ['Ofertas', '/perfumes?oferta=si'],
      ['Estuches', '/perfumes?estuche=si'],
    ]);
  });

  it('marks the category the listing shows, even with other filters and an order', async () => {
    const { goTo } = await renderHeader();

    await goTo('/perfumes?genero=caballero&orden=precio-asc');

    const nav = categories()!;
    expect(within(nav).getByRole('link', { name: 'Caballero' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Dama' }).getAttribute('aria-current')).toBeNull();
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
