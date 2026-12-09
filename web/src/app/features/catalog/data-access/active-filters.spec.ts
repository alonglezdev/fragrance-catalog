import { activeFiltersOf } from './active-filters';
import { changeFilters, emptyListingFilters, ListingFilters } from './listing-filters';

const everyFilter: ListingFilters = {
  ...emptyListingFilters,
  search: 'khamrah',
  brandSlug: 'lattafa',
  gender: 'Men',
  minPrice: 500,
  maxPrice: 1500,
  isOnSaleOnly: true,
  page: 3,
};

describe('activeFiltersOf', () => {
  it('names every applied filter except the search, which its box already shows', () => {
    const active = activeFiltersOf(everyFilter, [{ slug: 'lattafa', name: 'Lattafa' }]);

    expect(active.map((filter) => filter.label)).toEqual([
      'Lattafa',
      'Caballero',
      'Desde $500',
      'Hasta $1,500',
      'Solo en oferta',
    ]);
  });

  it('names a brand by its slug while the brands load', () => {
    const [brand] = activeFiltersOf({ ...emptyListingFilters, brandSlug: 'lattafa' }, []);

    expect(brand?.label).toBe('lattafa');
  });

  it('removes only its own filter and returns to the first page', () => {
    const maxPrice = activeFiltersOf(everyFilter, []).find((filter) => filter.key === 'maxPrice');

    expect(changeFilters(everyFilter, maxPrice!.removal)).toEqual({
      ...everyFilter,
      maxPrice: null,
      page: 1,
    });
  });

  it('leaves out an inverted price range, which is not applied', () => {
    const inverted = { ...emptyListingFilters, minPrice: 2000, maxPrice: 500 };

    expect(activeFiltersOf(inverted, [])).toEqual([]);
  });

  it('is empty when nothing narrows the listing', () => {
    expect(activeFiltersOf(emptyListingFilters, [])).toEqual([]);
  });
});
