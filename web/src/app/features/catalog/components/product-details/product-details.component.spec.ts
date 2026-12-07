import { IMAGE_LOADER } from '@angular/common';
import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { CatalogProductDetail } from '../../../../core/api/api-models';
import { cdnImageLoader } from '../../../../shared/util/cdn-image-loader';
import { ProductDetailsComponent } from './product-details.component';

const product: CatalogProductDetail = {
  slug: 'hawas-private-dulce',
  name: 'Hawas Private Dulce Extrait de Parfum 100ml Unisex',
  displayName: 'Hawas Private Dulce Extrait de Parfum',
  brandName: 'Rasasi',
  brandSlug: 'rasasi',
  gender: 'Unisex',
  sizeMl: 100,
  description: 'Una fragancia dulce y especiada.',
  imageUrls: [
    'https://cdn.example.com/stencil/1280w/products/1/1/a.jpg',
    'https://cdn.example.com/stencil/1280w/products/1/2/b.jpg',
  ],
  compareAtPrice: null,
  price: 1390,
  isOnSale: false,
  whatsAppUrl: 'https://wa.me/523312345678?text=Hola',
};

const renderDetails = (overrides: Partial<CatalogProductDetail> = {}) =>
  render(ProductDetailsComponent, {
    inputs: { product: { ...product, ...overrides } },
    providers: [provideRouter([]), { provide: IMAGE_LOADER, useValue: cdnImageLoader }],
  });

describe('ProductDetailsComponent', () => {
  it('shows the perfume with its price, details and description', async () => {
    await renderDetails();

    expect(screen.getByRole('heading', { level: 1, name: product.name })).toBeTruthy();
    expect(screen.getByText('$1,390')).toBeTruthy();
    expect(screen.getByText('Unisex · 100 ml')).toBeTruthy();
    expect(screen.queryByText('Oferta')).toBeNull();
    expect(screen.getByText('Una fragancia dulce y especiada.')).toBeTruthy();
    expect(
      screen.getByRole('img', {
        name: 'Rasasi Hawas Private Dulce Extrait de Parfum 100ml Unisex, foto 2 de 2',
      }),
    ).toBeTruthy();
  });

  it('shows a store offer with the label and the previous price struck through', async () => {
    await renderDetails({ compareAtPrice: 1590, isOnSale: true });

    expect(screen.getByText('Oferta')).toBeTruthy();
    expect(screen.getByText('$1,590').tagName).toBe('S');
    expect(screen.getByText('Precio anterior')).toBeTruthy();
  });

  it('opens WhatsApp in a new tab from the "Lo quiero" button', async () => {
    await renderDetails();

    const button = screen.getByRole('link', { name: 'Lo quiero' });

    expect(button.getAttribute('href')).toBe(product.whatsAppUrl);
    expect(button.getAttribute('target')).toBe('_blank');
    expect(button.getAttribute('rel')).toContain('noopener');
  });

  it('shows the WhatsApp button only when the store has a number', async () => {
    await renderDetails({ whatsAppUrl: null });

    expect(screen.queryByRole('link', { name: 'Lo quiero' })).toBeNull();
  });

  it('links the brand to the listing filtered by that brand', async () => {
    await renderDetails();

    expect(screen.getByRole('link', { name: 'Rasasi' }).getAttribute('href')).toBe(
      '/perfumes?marca=rasasi',
    );
  });
});
