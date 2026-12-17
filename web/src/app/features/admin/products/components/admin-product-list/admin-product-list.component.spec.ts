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
    expect(screen.getAllByText('Ganancia general').length).toBeGreaterThan(0);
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

  it('offers to create an exception for a perfume without one, with the perfume chosen', async () => {
    await renderList();

    const links = screen.getAllByRole('link', {
      name: 'Crear excepción para Khamrah EDP 100ml Unisex',
    });
    expect(links[0]?.getAttribute('href')).toBe('/admin/precios/excepciones/nueva?perfume=p-1');
  });

  it('offers to edit the exception a perfume already has, even a paused one', async () => {
    await renderList([
      adminProduct({ appliedRuleType: 'BrandRule', productExceptionId: 'rule-9' }),
    ]);

    const links = screen.getAllByRole('link', {
      name: 'Editar excepción de Khamrah EDP 100ml Unisex',
    });
    expect(links[0]?.getAttribute('href')).toBe('/admin/precios/excepciones/rule-9');
    expect(screen.queryByRole('link', { name: /Crear excepción/ })).toBeNull();
  });
});
