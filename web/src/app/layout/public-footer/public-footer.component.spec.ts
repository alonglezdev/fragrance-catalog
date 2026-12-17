import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import { PopularBrand, StoreInfo } from '../../core/api/api-models';
import { PublicFooterComponent } from './public-footer.component';

const storeWithoutContact: StoreInfo = {
  storeName: 'Tienda',
  hasWhatsApp: false,
  whatsAppUrl: null,
  whatsAppNumber: null,
  instagramUrl: null,
  facebookUrl: null,
  businessHours: null,
};

const storeWithEveryContact: StoreInfo = {
  storeName: 'Tienda',
  hasWhatsApp: true,
  whatsAppUrl: 'https://wa.me/523312345678',
  whatsAppNumber: '523312345678',
  instagramUrl: 'https://instagram.com/tienda',
  facebookUrl: 'https://facebook.com/tienda',
  businessHours: 'Lunes a sábado de 10 a 7',
};

const brand = (index: number): PopularBrand => ({
  slug: `marca-${index}`,
  name: `Marca ${index}`,
  productCount: 10 - index,
});

type BrandsResponse = PopularBrand[] | 'error';

const renderFooter = async (storeInfo: StoreInfo, brands: BrandsResponse = []) => {
  const result = await render(PublicFooterComponent, {
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([{ path: '**', children: [] }]),
    ],
  });
  TestBed.tick();
  const backend = TestBed.inject(HttpTestingController);
  backend.expectOne('/api/catalog/store').flush(storeInfo);
  const brandsRequest = backend.expectOne('/api/catalog/brands/popular');
  if (brands === 'error') {
    brandsRequest.flush({ status: 500 }, { status: 500, statusText: 'Internal Server Error' });
  } else {
    brandsRequest.flush(brands);
  }
  await result.fixture.whenStable();
  return result;
};

const socialLinks = () => screen.queryByRole('list', { name: 'Redes de la tienda' });

describe('PublicFooterComponent', () => {
  it('shows the Instagram, Facebook and WhatsApp of the store in new tabs', async () => {
    await renderFooter(storeWithEveryContact);

    const links = within(socialLinks()!).getAllByRole('link');

    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'Instagram de Tienda (abre en otra pestaña)',
      'Facebook de Tienda (abre en otra pestaña)',
      'WhatsApp de Tienda (abre en otra pestaña)',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://instagram.com/tienda',
      'https://facebook.com/tienda',
      'https://wa.me/523312345678',
    ]);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
    }
  });

  it('shows only the icons the store configured', async () => {
    await renderFooter({ ...storeWithoutContact, instagramUrl: 'https://instagram.com/tienda' });

    const links = within(socialLinks()!).getAllByRole('link');

    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'Instagram de Tienda (abre en otra pestaña)',
    ]);
  });

  it('leaves out the icons when the store configured none', async () => {
    await renderFooter(storeWithoutContact);

    expect(socialLinks()).toBeNull();
  });

  it('links each category to the listing with its filter in the address', async () => {
    await renderFooter(storeWithoutContact);

    const nav = screen.getByRole('navigation', { name: 'Categorías del sitio' });
    const links = within(nav).getAllByRole('link');

    expect(links.map((link) => [link.textContent?.trim(), link.getAttribute('href')])).toEqual([
      ['Dama', '/perfumes?genero=dama'],
      ['Caballero', '/perfumes?genero=caballero'],
      ['Unisex', '/perfumes?genero=unisex'],
      ['Ofertas', '/perfumes?oferta=si'],
      ['Estuches', '/perfumes?estuche=si'],
    ]);
  });

  it('lists at most six popular brands, each linked to its perfumes, then every brand', async () => {
    await renderFooter(
      storeWithoutContact,
      Array.from({ length: 8 }, (_, index) => brand(index + 1)),
    );

    const nav = screen.getByRole('navigation', { name: 'Marcas populares' });
    const links = within(nav).getAllByRole('link');

    expect(links).toHaveLength(7);
    expect(links[0]?.textContent?.trim()).toBe('Marca 1');
    expect(links[0]?.getAttribute('href')).toBe('/perfumes?marca=marca-1');
    expect(links[6]?.textContent?.trim()).toBe('Ver todas las marcas');
    expect(links[6]?.getAttribute('href')).toBe('/marcas');
  });

  it('hides the popular brands column when the brands fail to load', async () => {
    await renderFooter(storeWithoutContact, 'error');

    expect(screen.queryByRole('navigation', { name: 'Marcas populares' })).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Categorías del sitio' })).toBeTruthy();
  });

  it('shows the WhatsApp number the way customers write it, and the hours', async () => {
    await renderFooter(storeWithEveryContact);

    const contact = screen.getByRole('region', { name: 'Compra y contacto' });
    const whatsApp = within(contact).getByRole('link', {
      name: 'WhatsApp 33 1234 5678 (abre en otra pestaña)',
    });

    expect(whatsApp.getAttribute('href')).toBe('https://wa.me/523312345678');
    expect(within(contact).getByText('Lunes a sábado de 10 a 7')).toBeTruthy();
    expect(within(contact).getByText('Entrega local en Guadalajara')).toBeTruthy();
    expect(within(contact).getByText('Envíos a todo México')).toBeTruthy();
    expect(within(contact).getByText('Pago por transferencia o efectivo')).toBeTruthy();
  });

  it('leaves out the WhatsApp number and the hours when the store has none', async () => {
    await renderFooter(storeWithoutContact);

    const contact = screen.getByRole('region', { name: 'Compra y contacto' });

    expect(within(contact).queryByRole('link')).toBeNull();
    expect(within(contact).getAllByRole('listitem')).toHaveLength(3);
  });

  it('closes with the year and the name of the store', async () => {
    await renderFooter(storeWithoutContact);

    expect(screen.getByText(`© ${new Date().getFullYear()} Tienda`)).toBeTruthy();
  });

  it('leaves out the name and the closing line while the store has no name', async () => {
    await renderFooter({ ...storeWithoutContact, storeName: '' });

    expect(screen.queryByText(/©/)).toBeNull();
  });
});
