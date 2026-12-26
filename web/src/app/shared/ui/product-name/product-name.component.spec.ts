import { render, screen } from '@testing-library/angular';
import { PerfumeIdentity } from '../../util/perfume-text';
import { ProductNameComponent } from './product-name.component';

const eros: PerfumeIdentity = { displayName: 'Eros EDT', sizeMl: 100, gender: 'Women' };

describe('ProductNameComponent', () => {
  it('shows the name with the size and the audience below', async () => {
    await render(ProductNameComponent, { inputs: { product: eros } });

    const name = screen.getByText('Eros EDT');
    const details = screen.getByText('100 ml · Dama');
    expect(name.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole('heading')).toBeNull();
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

  it('names a link by the text it shows, with a space between lines', async () => {
    await render(
      `<a href="/"><app-product-name [product]="product" brandName="Versace"> · pierdes $120</app-product-name></a>`,
      { imports: [ProductNameComponent], componentProperties: { product: eros } },
    );

    expect(
      screen.getByRole('link', { name: 'Versace Eros EDT · pierdes $120 100 ml · Dama' }),
    ).toBeTruthy();
  });

  it('makes a heading of the name alone', async () => {
    await render(ProductNameComponent, {
      inputs: { product: eros, brandName: 'Versace', headingLevel: 3 },
    });

    expect(screen.getByRole('heading', { name: 'Eros EDT', level: 3 })).toBeTruthy();
  });

  it('keeps extra content on the line of the name', async () => {
    await render(`<app-product-name [product]="product"> · pierdes $120</app-product-name>`, {
      imports: [ProductNameComponent],
      componentProperties: { product: eros },
    });

    expect(screen.getByText('Eros EDT').parentElement?.textContent).toBe('Eros EDT · pierdes $120');
  });
});
