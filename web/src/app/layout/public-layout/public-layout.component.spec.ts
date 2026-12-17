import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { PublicLayoutComponent } from './public-layout.component';

describe('PublicLayoutComponent', () => {
  it('skips to the content without leaving the page', async () => {
    const result = await render(PublicLayoutComponent, {
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    TestBed.tick();
    const backend = TestBed.inject(HttpTestingController);
    backend.expectOne('/api/catalog/brands/popular').flush([]);
    backend.expectOne('/api/catalog/store').flush({
      storeName: 'Tienda',
      hasWhatsApp: false,
      whatsAppUrl: null,
      whatsAppNumber: null,
      instagramUrl: null,
      facebookUrl: null,
      businessHours: null,
    });
    await result.fixture.whenStable();

    const wasNotCancelled = fireEvent.click(
      screen.getByRole('link', { name: 'Saltar al contenido' }),
    );

    expect(wasNotCancelled).toBe(false);
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('contentinfo')).toBeTruthy();
  });
});
