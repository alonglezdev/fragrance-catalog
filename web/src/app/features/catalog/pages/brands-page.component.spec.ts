import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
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

  it('says there are no brands yet when the catalog has none', async () => {
    await renderPage([]);

    expect(screen.getByRole('heading', { name: 'Todavía no hay marcas' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver todos los perfumes' })).toBeTruthy();
  });
});
