import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { StoreInfo } from '../../core/api/api-models';
import { PublicLayoutComponent } from './public-layout.component';

const renderWithStore = async (storeInfo: StoreInfo) => {
  const result = await render(PublicLayoutComponent, {
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
  });
  TestBed.tick();
  TestBed.inject(HttpTestingController).expectOne('/api/catalog/store').flush(storeInfo);
  await result.fixture.whenStable();
  return result;
};

describe('PublicLayoutComponent', () => {
  it('links the footer to the WhatsApp chat of the store', async () => {
    await renderWithStore({
      storeName: 'Tienda',
      hasWhatsApp: true,
      whatsAppUrl: 'https://wa.me/523312345678',
    });

    const link = screen.getByRole('link', { name: 'Escríbenos por WhatsApp' });

    expect(link.getAttribute('href')).toBe('https://wa.me/523312345678');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('hides the WhatsApp link when the store has no number', async () => {
    await renderWithStore({ storeName: 'Tienda', hasWhatsApp: false, whatsAppUrl: null });

    expect(screen.queryByRole('link', { name: 'Escríbenos por WhatsApp' })).toBeNull();
  });
});
