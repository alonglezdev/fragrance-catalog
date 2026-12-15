import {
  apiQueryFromFilters,
  changeFilters,
  emptyListingFilters,
  filtersFromQueryParams,
  hasActiveFilters,
  hasInvertedPrices,
  queryParamsFromFilters,
  withoutFilters,
} from './listing-filters';

describe('listing filters', () => {
  it('reads every filter from the Spanish query params', () => {
    const filters = filtersFromQueryParams({
      q: ' khamrah ',
      marca: 'lattafa',
      genero: 'caballero',
      'precio-min': '500',
      'precio-max': '2000',
      oferta: 'si',
      estuche: 'si',
      orden: 'precio-desc',
      pagina: '3',
    });

    expect(filters).toEqual({
      search: 'khamrah',
      brandSlug: 'lattafa',
      gender: 'Men',
      minPrice: 500,
      maxPrice: 2000,
      isOnSaleOnly: true,
      isGiftSetOnly: true,
      sort: 'PriceDescending',
      page: 3,
    });
  });

  it('ignores values it does not understand, so an old or edited link still opens', () => {
    const filters = filtersFromQueryParams({
      genero: 'niños',
      orden: 'popular',
      pagina: 'dos',
      'precio-min': '-5',
    });

    expect(filters).toEqual(emptyListingFilters);
  });

  it('writes only what differs from the defaults', () => {
    const params = queryParamsFromFilters({
      ...emptyListingFilters,
      brandSlug: 'lattafa',
      gender: 'Women',
    });

    expect(params).toEqual({
      q: null,
      marca: 'lattafa',
      genero: 'dama',
      'precio-min': null,
      'precio-max': null,
      oferta: null,
      estuche: null,
      orden: null,
      pagina: null,
    });
  });

  it('round-trips the filters through the address bar', () => {
    const filters = {
      ...emptyListingFilters,
      search: 'oud',
      minPrice: 100,
      isOnSaleOnly: true,
      isGiftSetOnly: true,
      sort: 'PriceAscending' as const,
      page: 4,
    };

    const params = Object.fromEntries(
      Object.entries(queryParamsFromFilters(filters))
        .filter(([, value]) => value !== null)
        .map(([key, value]) => [key, String(value)]),
    );

    expect(filtersFromQueryParams(params)).toEqual(filters);
  });

  it('maps the filters to the API names and leaves out what was not chosen', () => {
    expect(apiQueryFromFilters({ ...emptyListingFilters, gender: 'Unisex', page: 2 })).toEqual({
      Sort: 'Name',
      Page: 2,
      PageSize: 24,
      Gender: 'Unisex',
    });
  });

  it('asks the API for gift sets only when the customer chose them', () => {
    expect(apiQueryFromFilters({ ...emptyListingFilters, isGiftSetOnly: true })).toEqual({
      Sort: 'Name',
      Page: 1,
      PageSize: 24,
      IsGiftSetOnly: true,
    });
  });

  it('goes back to the first page when a filter changes', () => {
    const onPageThree = { ...emptyListingFilters, page: 3 };

    expect(changeFilters(onPageThree, { brandSlug: 'lattafa' }).page).toBe(1);
    expect(changeFilters(onPageThree, { sort: 'PriceAscending' }).page).toBe(1);
    expect(changeFilters(onPageThree, { page: 4 }).page).toBe(4);
  });

  it('leaves an inverted price range out of the API query', () => {
    const query = apiQueryFromFilters({ ...emptyListingFilters, minPrice: 2000, maxPrice: 500 });

    expect(query).not.toHaveProperty('MinPrice');
    expect(query).not.toHaveProperty('MaxPrice');
  });

  it('accepts a range with the same price on both ends', () => {
    expect(hasInvertedPrices({ minPrice: 500, maxPrice: 500 })).toBe(false);
    expect(hasInvertedPrices({ minPrice: 501, maxPrice: 500 })).toBe(true);
    expect(hasInvertedPrices({ minPrice: 501, maxPrice: null })).toBe(false);
  });

  it('keeps the search and the order when it removes the filters', () => {
    const narrowed = {
      ...emptyListingFilters,
      search: 'oud',
      sort: 'PriceAscending' as const,
      brandSlug: 'lattafa',
      minPrice: 500,
      isOnSaleOnly: true,
      isGiftSetOnly: true,
      page: 3,
    };

    expect(withoutFilters(narrowed)).toEqual({
      ...emptyListingFilters,
      search: 'oud',
      sort: 'PriceAscending',
    });
  });

  it('does not count the search as a filter', () => {
    expect(hasActiveFilters({ ...emptyListingFilters, search: 'oud' })).toBe(false);
  });

  it('knows whether anything narrows the listing', () => {
    expect(hasActiveFilters(emptyListingFilters)).toBe(false);
    expect(hasActiveFilters({ ...emptyListingFilters, sort: 'PriceAscending', page: 2 })).toBe(
      false,
    );
    expect(hasActiveFilters({ ...emptyListingFilters, isOnSaleOnly: true })).toBe(true);
    expect(hasActiveFilters({ ...emptyListingFilters, isGiftSetOnly: true })).toBe(true);
  });
});
