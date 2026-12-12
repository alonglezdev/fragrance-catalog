import { render, screen } from '@testing-library/angular';
import { CatalogToolbarComponent } from './catalog-toolbar.component';

describe('CatalogToolbarComponent', () => {
  it('names the order "Ordenar por" for screen readers with a label tied to the select', async () => {
    await render(CatalogToolbarComponent, { inputs: { searchText: '', sort: 'PriceAscending' } });

    const order = screen.getByRole('combobox', { name: 'Ordenar por' });
    expect(order.getAttribute('aria-label')).toBeNull();
    expect(screen.getByText('Ordenar por').className).toContain('sr-only');
  });

  it('shows the chosen order with its prefix while the options stay plain', async () => {
    await render(CatalogToolbarComponent, { inputs: { searchText: '', sort: 'PriceAscending' } });

    expect(screen.getByText('Ordenar: Precio, menor a mayor')).toBeTruthy();
    const options = screen.getAllByRole('option', { hidden: true });
    expect(options.map((option) => option.textContent?.trim())).toEqual([
      'Nombre',
      'Precio, menor a mayor',
      'Precio, mayor a menor',
    ]);
  });
});
