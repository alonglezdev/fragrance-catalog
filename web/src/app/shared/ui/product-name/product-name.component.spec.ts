import { render, screen } from '@testing-library/angular';
import { PerfumeIdentity } from '../../util/perfume-text';
import { ProductNameComponent } from './product-name.component';

const eros: PerfumeIdentity = {
  displayName: 'Eros EDT',
  sizeMl: 100,
  gender: 'Women',
  pieceCount: null,
};

describe('ProductNameComponent', () => {
  it('shows the name with the size and the audience in columns below', async () => {
    await render(ProductNameComponent, { inputs: { product: eros } });

    const name = screen.getByText('Eros EDT');
    const size = screen.getByText('100 ml');
    const audience = screen.getByText('Dama');
    expect(name.compareDocumentPosition(size) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(size.nextElementSibling).toBe(audience);
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByText(/Estuche/)).toBeNull();
  });

  it('adds the pieces of a gift set below its size', async () => {
    await render(ProductNameComponent, { inputs: { product: { ...eros, pieceCount: 3 } } });

    const pieces = screen.getByText('Estuche de 3 piezas');
    expect(
      screen.getByText('100 ml').compareDocumentPosition(pieces) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('shows the brand only when it is given', async () => {
    const { rerender } = await render(ProductNameComponent, { inputs: { product: eros } });
    expect(screen.queryByText('Versace')).toBeNull();

    await rerender({ inputs: { product: eros, brandName: 'Versace' } });

    expect(screen.getByText('Versace')).toBeTruthy();
  });

  it('shows only the name when neither the size nor the audience is known', async () => {
    const { container } = await render(ProductNameComponent, {
      inputs: { product: { ...eros, sizeMl: null, gender: 'Unspecified' } },
    });

    expect(container.textContent?.trim()).toBe('Eros EDT');
  });

  it('names a link by the text it shows, with a space between lines and columns', async () => {
    await render(`<a href="/"><app-product-name [product]="product" brandName="Versace" /></a>`, {
      imports: [ProductNameComponent],
      componentProperties: { product: { ...eros, pieceCount: 2 } },
    });

    expect(
      screen.getByRole('link', { name: 'Versace Eros EDT 100 ml Dama Estuche de 2 piezas' }),
    ).toBeTruthy();
  });

  it('makes a heading of the name alone', async () => {
    await render(ProductNameComponent, {
      inputs: { product: eros, brandName: 'Versace', headingLevel: 3 },
    });

    expect(screen.getByRole('heading', { name: 'Eros EDT', level: 3 })).toBeTruthy();
  });
});
