import { IMAGE_LOADER } from '@angular/common';
import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { CatalogProduct } from '../../../../core/api/api-models';
import { cdnImageLoader } from '../../../../shared/util/cdn-image-loader';
import { ProductCardComponent } from './product-card.component';

const product: CatalogProduct = {
  slug: 'khamrah-edp-100ml-unisex',
  name: 'Khamrah EDP 100ml Unisex',
  displayName: 'Khamrah EDP',
  brandName: 'Lattafa',
  brandSlug: 'lattafa',
  gender: 'Men',
  sizeMl: 100,
  isGiftSet: false,
  pieceCount: null,
  pieces: [],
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
  it('shows brand, display name, gender and size, and price, and links to the perfume', async () => {
    await renderCard();

    expect(screen.getByText('Lattafa')).toBeTruthy();
    expect(screen.getByText('Khamrah EDP')).toBeTruthy();
    expect(screen.getByText('100 ml').nextElementSibling?.textContent).toBe('Caballero');
    expect(screen.getByText('$1,197.90')).toBeTruthy();
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      '/perfumes/khamrah-edp-100ml-unisex',
    );
  });

  it('names the link with the whole display name even when it is clamped to two lines', async () => {
    const longName = 'Hawas Private Dulce Extrait de Parfum Edición Especial de Aniversario';
    await renderCard({ displayName: longName });

    expect(screen.getByRole('link', { name: new RegExp(longName) })).toBeTruthy();
  });

  it('shows the pieces of a gift set instead of the size of one of them', async () => {
    await renderCard({
      displayName: '212 Heroes Estuche 3 Piezas',
      gender: 'Women',
      sizeMl: 80,
      isGiftSet: true,
      pieceCount: 3,
      pieces: ['EDP 80ml', 'Locion Corporal 100ml', 'Miniatura 10ml'],
    });

    expect(screen.getByText('Estuche de 3 piezas').nextElementSibling?.textContent).toBe('Dama');
    expect(screen.queryByText(/80 ml/)).toBeNull();
  });

  it('shows only the gender or only the size when the other is unknown', async () => {
    const { rerender } = await renderCard({ sizeMl: null });
    expect(screen.getByText('Caballero')).toBeTruthy();

    await rerender({ inputs: { product: { ...product, gender: 'Unspecified' } } });
    expect(screen.getByText('100 ml')).toBeTruthy();
  });

  it('keeps the photo out of the link name, since brand and name are already there', async () => {
    await renderCard();

    expect(screen.getByRole('link', { name: /^Lattafa Khamrah EDP/ })).toBeTruthy();
    expect(document.querySelector('img')?.getAttribute('alt')).toBe('');
  });

  it('shows no offer when the perfume is not on sale', async () => {
    await renderCard();

    expect(screen.queryByText('Oferta')).toBeNull();
    expect(screen.queryByText('Precio anterior')).toBeNull();
  });

  it('shows a store offer on the photo and the previous price struck through next to the price', async () => {
    await renderCard({ compareAtPrice: 1390, isOnSale: true });

    expect(screen.getByText('Oferta').closest('p')).toBeNull();
    expect(screen.getByText('Oferta').parentElement?.querySelector('img')).toBeTruthy();
    expect(screen.getByText('$1,390').tagName).toBe('S');
    expect(
      screen.getByRole('link', { name: /^Oferta Lattafa .* \$1,197\.90 Precio anterior \$1,390$/ }),
    ).toBeTruthy();
  });

  it('keeps the offer label when the perfume on sale has no photo', async () => {
    await renderCard({ compareAtPrice: 1390, isOnSale: true, mainImageUrl: null });

    expect(screen.getByText('Oferta')).toBeTruthy();
    expect(screen.getByText('Sin foto')).toBeTruthy();
  });

  it('says there is no photo when the perfume has none', async () => {
    await renderCard({ mainImageUrl: null });

    expect(screen.getByText('Sin foto')).toBeTruthy();
    expect(document.querySelector('img')).toBeNull();
  });

  it('says there is no photo when the photo fails to load', async () => {
    await renderCard();

    fireEvent.error(document.querySelector('img')!);

    expect(await screen.findByText('Sin foto')).toBeTruthy();
    expect(document.querySelector('img')).toBeNull();
  });
});
