import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { adminProduct } from '../../../../../../testing/admin-products';
import { provideAppLocale } from '../../../../../core/config/locale';
import { AdminProductListComponent } from './admin-product-list.component';

const menuName = 'Acciones de Lattafa Khamrah EDP 100 ml Unisex';

describe('AdminProductListComponent', () => {
  const renderList = (products = [adminProduct()], extraInputs: Record<string, unknown> = {}) =>
    render(AdminProductListComponent, {
      inputs: { products, ...extraInputs },
      providers: [provideRouter([]), provideAppLocale()],
    });

  const chooseAction = (name: string) => {
    fireEvent.click(screen.getAllByRole('button', { name: menuName })[0]!);
    fireEvent.click(screen.getByRole('menuitem', { name }));
  };

  it('shows the name customers see with its size and audience, never the supplier name', async () => {
    await renderList();

    expect(screen.getAllByText('Khamrah EDP').length).toBeGreaterThan(0);
    expect(screen.getAllByText('100 ml · Unisex').length).toBeGreaterThan(0);
    expect(screen.queryByText('Khamrah EDP 100ml Unisex')).toBeNull();
  });

  it('shows cost, price, profit, what set the price and status', async () => {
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

  it('asks to hide the product from its menu', async () => {
    const { fixture } = await renderList();
    const hiddenChange = vi.fn();
    fixture.componentInstance.hiddenChange.subscribe(hiddenChange);

    chooseAction('Ocultar del catálogo');

    expect(hiddenChange).toHaveBeenCalledWith({ product: adminProduct(), value: true });
  });

  it('offers to show and take out of the featured a hidden, featured product', async () => {
    const product = adminProduct({ isHidden: true, isFeatured: true });
    const { fixture } = await renderList([product]);
    const featuredChange = vi.fn();
    fixture.componentInstance.featuredChange.subscribe(featuredChange);

    fireEvent.click(screen.getAllByRole('button', { name: menuName })[0]!);
    expect(screen.getByRole('menuitem', { name: 'Mostrar en el catálogo' })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Quitar de destacados' }));

    expect(featuredChange).toHaveBeenCalledWith({ product, value: false });
  });

  it('opens a new exception with the perfume chosen when it has none', async () => {
    const { fixture } = await renderList();
    const exceptionOpened = vi.fn();
    fixture.componentInstance.exceptionOpened.subscribe(exceptionOpened);

    chooseAction('Crear excepción');

    expect(exceptionOpened).toHaveBeenCalledWith({
      path: '/admin/precios/excepciones/nueva',
      queryParams: { perfume: 'p-1' },
    });
  });

  it('opens the exception the perfume already has, even a paused one', async () => {
    const { fixture } = await renderList([
      adminProduct({ appliedRuleType: 'BrandRule', productExceptionId: 'rule-9' }),
    ]);
    const exceptionOpened = vi.fn();
    fixture.componentInstance.exceptionOpened.subscribe(exceptionOpened);

    chooseAction('Editar excepción');

    expect(exceptionOpened).toHaveBeenCalledWith({
      path: '/admin/precios/excepciones/rule-9',
      queryParams: null,
    });
  });
  it('chooses a row or the whole page from the table', async () => {
    const { fixture } = await renderList([adminProduct(), adminProduct({ id: 'p-2' })], {
      selectedIds: new Set(['p-2']),
    });
    const selectionToggle = vi.fn();
    const pageSelectionChange = vi.fn();
    fixture.componentInstance.selectionToggle.subscribe(selectionToggle);
    fixture.componentInstance.pageSelectionChange.subscribe(pageSelectionChange);

    const rowBoxes = screen.getAllByRole('checkbox', {
      name: 'Seleccionar Lattafa Khamrah EDP 100 ml Unisex',
    });
    expect(rowBoxes.map((box) => (box as HTMLInputElement).checked)).toEqual([false, true]);
    fireEvent.click(rowBoxes[0]!);
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Seleccionar los perfumes de esta página' }),
    );

    expect(selectionToggle).toHaveBeenCalledWith('p-1');
    expect(pageSelectionChange).toHaveBeenCalledWith(true);
  });

  it('turns each card into a box to tick while choosing, without its menu', async () => {
    const { fixture } = await renderList([adminProduct()], { isSelecting: true });
    const selectionToggle = vi.fn();
    fixture.componentInstance.selectionToggle.subscribe(selectionToggle);

    expect(screen.getAllByRole('button', { name: menuName })).toHaveLength(1);
    fireEvent.click(
      screen.getByLabelText('Seleccionar Lattafa Khamrah EDP 100 ml Unisex', { selector: '[id]' }),
    );

    expect(selectionToggle).toHaveBeenCalledWith('p-1');
  });
});
