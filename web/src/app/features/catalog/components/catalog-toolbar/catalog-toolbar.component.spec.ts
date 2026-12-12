import { render, screen } from '@testing-library/angular';
import { CatalogToolbarComponent } from './catalog-toolbar.component';

describe('CatalogToolbarComponent', () => {
  it('names the order "Ordenar por" with a label tied to the select', async () => {
    await render(CatalogToolbarComponent, { inputs: { searchText: '', sort: 'PriceAscending' } });

    const order = screen.getByRole('combobox', { name: 'Ordenar por' });
    expect(order.closest('label')?.textContent).toContain('Ordenar por');
    expect(order.getAttribute('aria-label')).toBeNull();
    expect((order as HTMLSelectElement).selectedOptions[0]?.textContent?.trim()).toBe(
      'Precio: menor a mayor',
    );
  });
});
