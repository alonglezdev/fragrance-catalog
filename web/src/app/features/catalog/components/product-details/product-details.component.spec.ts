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
  isGiftSet: false,
  pieceCount: null,
  pieces: [],
  description: 'Una fragancia dulce y especiada.\nPresentación: 100 ml Extrait de Parfum',
  family: 'Ámbar Vainilla',
  topNotes: ['Canela', 'Pimienta'],
  heartNotes: ['Rosa'],
  baseNotes: ['Vainilla', 'Ámbar'],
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
  it('shows the perfume by its display name, with its price, details and description', async () => {
    await renderDetails();

    expect(screen.getByRole('heading', { level: 1, name: product.displayName })).toBeTruthy();
    expect(screen.getByText('$1,390')).toBeTruthy();
    expect(screen.getByText('100 ml').nextElementSibling?.textContent).toBe('Unisex');
    expect(screen.queryByText('Oferta')).toBeNull();
    expect(screen.getByText('Una fragancia dulce y especiada.').tagName).toBe('P');
    expect(screen.getByText('Presentación: 100 ml Extrait de Parfum').tagName).toBe('P');
    expect(
      screen.getByRole('img', {
        name: 'Rasasi Hawas Private Dulce Extrait de Parfum, foto 2 de 2',
      }),
    ).toBeTruthy();
  });

  it('shows the olfactory family and each layer of notes as tags', async () => {
    await renderDetails();

    expect(screen.getByRole('heading', { level: 2, name: 'Notas olfativas' })).toBeTruthy();
    expect(screen.getByText('Ámbar Vainilla')).toBeTruthy();
    expect(screen.getByText('Salida')).toBeTruthy();
    expect(screen.getByText('Canela').tagName).toBe('LI');
    expect(screen.getByText('Fondo')).toBeTruthy();
  });

  it('leaves out a layer without notes', async () => {
    await renderDetails({ heartNotes: [] });

    expect(screen.queryByText('Corazón')).toBeNull();
    expect(screen.getByText('Salida')).toBeTruthy();
  });

  it('shows the family without the notes heading when the description has no notes', async () => {
    await renderDetails({ topNotes: [], heartNotes: [], baseNotes: [] });

    expect(screen.queryByRole('heading', { name: 'Notas olfativas' })).toBeNull();
    expect(screen.getByText('Ámbar Vainilla')).toBeTruthy();
  });

  it('shows nothing about notes when the description has none', async () => {
    await renderDetails({ family: null, topNotes: [], heartNotes: [], baseNotes: [] });

    expect(screen.queryByRole('heading', { name: 'Notas olfativas' })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Descripción' })).toBeTruthy();
  });

  it('shows the pieces of a gift set and says it is a set instead of its size', async () => {
    await renderDetails({
      displayName: '212 Heroes Estuche 3 Piezas',
      gender: 'Women',
      sizeMl: 80,
      isGiftSet: true,
      pieceCount: 3,
      pieces: ['EDP 80ml', 'Locion Corporal 100ml', 'Miniatura 10ml'],
    });

    expect(screen.getByText('Estuche de 3 piezas').nextElementSibling?.textContent).toBe('Dama');
    expect(screen.getByRole('heading', { level: 2, name: 'Incluye' })).toBeTruthy();
    expect(screen.getByText('Locion Corporal 100ml').tagName).toBe('LI');
  });

  it('shows what the store promises next to the order button', async () => {
    await renderDetails();

    expect(screen.getByText('Originales garantizados')).toBeTruthy();
    expect(screen.getByText('Envíos a todo México')).toBeTruthy();
    expect(screen.getByText('Entrega en Guadalajara')).toBeTruthy();
    expect(screen.getByText('Pago por transferencia o efectivo')).toBeTruthy();
  });

  it('shows a store offer with the label and the previous price struck through', async () => {
    await renderDetails({ compareAtPrice: 1590, isOnSale: true });

    expect(screen.getByText('Oferta')).toBeTruthy();
    expect(screen.getByText('$1,590').tagName).toBe('S');
    expect(screen.getByText('Precio anterior')).toBeTruthy();
  });

  it('opens WhatsApp in a new tab from the "Lo quiero" button and says so', async () => {
    await renderDetails();

    const button = screen.getByRole('link', {
      name: /^Lo quiero\s\(abre WhatsApp en otra pestaña\)$/,
    });
    expect(screen.getByText('Te atendemos por WhatsApp')).toBeTruthy();

    expect(button.getAttribute('href')).toBe(product.whatsAppUrl);
    expect(button.getAttribute('target')).toBe('_blank');
    expect(button.getAttribute('rel')).toContain('noopener');
  });

  it('shows the WhatsApp button only when the store has a number', async () => {
    await renderDetails({ whatsAppUrl: null });

    expect(screen.queryByRole('link', { name: /Lo quiero/ })).toBeNull();
    expect(screen.queryByText('Te atendemos por WhatsApp')).toBeNull();
  });

  it('links the brand to the listing filtered by that brand', async () => {
    await renderDetails();

    expect(screen.getByRole('link', { name: 'Rasasi' }).getAttribute('href')).toBe(
      '/perfumes?marca=rasasi',
    );
  });
});
