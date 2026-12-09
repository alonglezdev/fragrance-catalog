import { fireEvent, render, screen } from '@testing-library/angular';
import { ActiveFilter } from '../../data-access/active-filters';
import { ActiveFiltersComponent } from './active-filters.component';

const brand: ActiveFilter = { key: 'brandSlug', label: 'Lattafa', removal: { brandSlug: null } };
const gender: ActiveFilter = { key: 'gender', label: 'Caballero', removal: { gender: null } };

describe('ActiveFiltersComponent', () => {
  it('removes the filter whose chip the customer taps', async () => {
    const remove = vi.fn();
    await render(ActiveFiltersComponent, {
      inputs: { filters: [brand, gender] },
      on: { remove },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Quitar filtro Caballero' }));

    expect(remove.mock.calls).toEqual([[gender]]);
  });
});
