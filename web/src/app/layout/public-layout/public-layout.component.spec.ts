import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { StoreInfo } from '../../core/api/api-models';
import { PublicLayoutComponent } from './public-layout.component';

const renderWithStore = async (storeInfo: StoreInfo) => {
  const result = await render(PublicLayoutComponent, {
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([{ path: '**', children: [] }]),
    ],
  });
  TestBed.tick();
  TestBed.inject(HttpTestingController).expectOne('/api/catalog/store').flush(storeInfo);
  await result.fixture.whenStable();
  return result;
};

const withoutPublicContact = {
  whatsAppNumber: null,
  instagramUrl: null,
  facebookUrl: null,
  businessHours: null,
};

describe('PublicLayoutComponent', () => {
  it('links the footer to the WhatsApp chat of the store', async () => {
    await renderWithStore({
      storeName: 'Tienda',
      hasWhatsApp: true,
      whatsAppUrl: 'https://wa.me/523312345678',
      ...withoutPublicContact,
    });

    const link = screen.getByRole('link', {
      name: 'Escríbenos por WhatsApp (abre en otra pestaña)',
    });

    expect(link.getAttribute('href')).toBe('https://wa.me/523312345678');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('hides the WhatsApp link when the store has no number', async () => {
    await renderWithStore({
      storeName: 'Tienda',
      hasWhatsApp: false,
      whatsAppUrl: null,
      ...withoutPublicContact,
    });

    expect(
      screen.queryByRole('link', { name: 'Escríbenos por WhatsApp (abre en otra pestaña)' }),
    ).toBeNull();
  });

  it('skips to the content without leaving the page', async () => {
    await renderWithStore({
      storeName: 'Tienda',
      hasWhatsApp: false,
      whatsAppUrl: null,
      ...withoutPublicContact,
    });

    const wasNotCancelled = fireEvent.click(
      screen.getByRole('link', { name: 'Saltar al contenido' }),
    );

    expect(wasNotCancelled).toBe(false);
    expect(document.activeElement).toBe(screen.getByRole('main'));
  });

  it('hides the header search on the listing, which has its own, and on a perfume, to keep the header compact', async () => {
    const { fixture } = await renderWithStore({
      storeName: 'Tienda',
      hasWhatsApp: false,
      whatsAppUrl: null,
      ...withoutPublicContact,
    });
    const router = TestBed.inject(Router);
    const goTo = async (url: string) => {
      await router.navigateByUrl(url);
      await fixture.whenStable();
    };

    await goTo('/perfumes?marca=lattafa');
    expect(screen.queryByRole('searchbox', { name: 'Buscar perfumes' })).toBeNull();

    await goTo('/perfumes/khamrah');
    expect(screen.queryByRole('searchbox', { name: 'Buscar perfumes' })).toBeNull();

    await goTo('/');
    expect(screen.getByRole('searchbox', { name: 'Buscar perfumes' })).toBeTruthy();
  });
});
