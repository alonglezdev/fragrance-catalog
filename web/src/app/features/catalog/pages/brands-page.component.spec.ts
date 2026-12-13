import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import { CatalogBrand } from '../../../core/api/api-models';
import { BrandsPage } from './brands-page.component';

describe('BrandsPage', () => {
  const renderPage = async (brands: CatalogBrand[]) => {
    const { fixture } = await render(BrandsPage, {
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend
      .match('/api/catalog/store')
      .forEach((request) =>
        request.flush({ storeName: 'Tienda', hasWhatsApp: false, whatsAppUrl: null }),
      );
    backend.expectOne('/api/catalog/brands').flush(brands);
    await fixture.whenStable();
  };

  it('lists every brand under its letter, each linking to its perfumes', async () => {
    await renderPage([
      { slug: 'lattafa', name: 'Lattafa' },
      { slug: 'armaf', name: 'Armaf' },
    ]);

    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent?.trim()),
    ).toEqual(['A', 'L']);
    expect(screen.getByRole('link', { name: 'Armaf' }).getAttribute('href')).toBe(
      '/perfumes?marca=armaf',
    );
  });

  it('lists the letters that have brands, each jumping to its group', async () => {
    await renderPage([
      { slug: 'lattafa', name: 'Lattafa' },
      { slug: 'armaf', name: 'Armaf' },
      { slug: '4711', name: '4711' },
    ]);

    const index = screen.getByRole('navigation', { name: 'Marcas por letra' });
    const letters = within(index).getAllByRole('link');

    expect(letters.map((letter) => letter.textContent?.trim())).toEqual(['A', 'L', '#']);
    expect(letters[1]?.getAttribute('href')).toBe('/marcas#brands-l');
    expect(
      within(index).getByRole('link', { name: 'Marcas que empiezan con un número o un signo' }),
    ).toBeTruthy();
  });

  it('says there are no brands yet when the catalog has none', async () => {
    await renderPage([]);

    expect(screen.getByRole('heading', { name: 'Todavía no hay marcas' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver todos los perfumes' })).toBeTruthy();
  });
});
