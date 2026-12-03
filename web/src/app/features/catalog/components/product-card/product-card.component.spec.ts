import { IMAGE_LOADER } from '@angular/common';
import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { CatalogProduct } from '../../../../core/api/api-models';
import { cdnImageLoader } from '../../../../shared/util/cdn-image-loader';
import { ProductCardComponent } from './product-card.component';

const product: CatalogProduct = {
  slug: 'khamrah-edp-100ml-unisex',
  name: 'Khamrah EDP 100ml Unisex',
  brandName: 'Lattafa',
  brandSlug: 'lattafa',
  gender: 'Unisex',
  sizeMl: 100,
  compareAtPrice: null,
  price: 1197.9,
  isOnSale: false,
  mainImageUrl: 'https://cdn.example.com/stencil/1280w/products/1/2/khamrah.jpg',
  whatsAppUrl: null,
};

const renderCard = (overrides: Partial<CatalogProduct> = {}) =>
  render(ProductCardComponent, {
    inputs: { product: { ...product, ...overrides } },
    providers: [provideRouter([]), { provide: IMAGE_LOADER, useValue: cdnImageLoader }],
  });

describe('ProductCardComponent', () => {
  it('shows the photo, brand, name, size and price, and links to the perfume', async () => {
    await renderCard();

    expect(screen.getByRole('img', { name: 'Lattafa Khamrah EDP 100ml Unisex' })).toBeTruthy();
    expect(screen.getByText('Lattafa')).toBeTruthy();
    expect(screen.getByText('100 ml')).toBeTruthy();
    expect(screen.getByText('$1,197.90')).toBeTruthy();
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      '/perfumes/khamrah-edp-100ml-unisex',
    );
  });

  it('shows no offer when the perfume has no price to compare with', async () => {
    await renderCard();

    expect(screen.queryByText('Oferta')).toBeNull();
    expect(screen.queryByText('Precio anterior')).toBeNull();
  });

  it('shows a store offer with the label and the previous price struck through', async () => {
    await renderCard({ compareAtPrice: 1390, isOnSale: true });

    expect(screen.getByText('Oferta')).toBeTruthy();
    expect(screen.getByText('$1,390').tagName).toBe('S');
    expect(screen.getByText('Precio anterior')).toBeTruthy();
  });

  it('says there is no photo when the perfume has none', async () => {
    await renderCard({ mainImageUrl: null, sizeMl: null });

    expect(screen.getByText('Sin foto')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });
});
