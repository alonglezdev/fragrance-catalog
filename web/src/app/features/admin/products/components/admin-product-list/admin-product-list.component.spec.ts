import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { adminProduct } from '../../../../../../testing/admin-products';
import { provideAppLocale } from '../../../../../core/config/locale';
import { AdminProductListComponent } from './admin-product-list.component';

describe('AdminProductListComponent', () => {
  const renderList = (products = [adminProduct()]) =>
    render(AdminProductListComponent, {
      inputs: { products },
      providers: [provideRouter([]), provideAppLocale()],
    });

  it('shows cost, price, profit, rule and status', async () => {
    await renderList([adminProduct({ isHidden: true, isFeatured: true })]);

    expect(screen.getAllByText('$600').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$1,200').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rango base').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Oculto').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Destacado').length).toBeGreaterThan(0);
  });

  it('marks a low profit as such', async () => {
    await renderList([adminProduct({ profit: 20, isLowProfit: true })]);

    expect(screen.getAllByText('(baja)').length).toBeGreaterThan(0);
  });

  it('asks to hide the product when "Ocultar" is chosen', async () => {
    const { fixture } = await renderList();
    const hiddenChange = vi.fn();
    fixture.componentInstance.hiddenChange.subscribe(hiddenChange);

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar Khamrah EDP 100ml Unisex' }));

    expect(hiddenChange).toHaveBeenCalledWith({ product: adminProduct(), value: true });
  });

  it('links to the pricing page with the perfume chosen', async () => {
    await renderList();

    expect(
      screen
        .getByRole('link', { name: 'Crear regla para Khamrah EDP 100ml Unisex' })
        .getAttribute('href'),
    ).toBe('/admin/precios/excepciones/nueva?perfume=p-1');
  });
});
