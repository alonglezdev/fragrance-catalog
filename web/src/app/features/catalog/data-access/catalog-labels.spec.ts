import { listingDescription, listingTitle } from './catalog-labels';
import { emptyListingFilters } from './listing-filters';

describe('listing title and description', () => {
  it('stay general when nothing narrows the listing', () => {
    expect(listingTitle(emptyListingFilters, null)).toBe('Perfumes');
    expect(listingDescription(emptyListingFilters, null)).toContain('Busca y filtra perfumes');
  });

  it('name the brand, the gender and the offers', () => {
    const filters = { ...emptyListingFilters, gender: 'Men' as const, isOnSaleOnly: true };

    expect(listingTitle(filters, 'Lattafa')).toBe('Perfumes Lattafa para caballero en oferta');
    expect(listingDescription(filters, 'Lattafa')).toBe(
      'Perfumes Lattafa para caballero en oferta, con precios claros. Elige el tuyo y pídelo en un mensaje.',
    );
  });

  it('name a unisex listing the way customers say it', () => {
    expect(listingTitle({ ...emptyListingFilters, gender: 'Unisex' }, null)).toBe(
      'Perfumes unisex',
    );
  });

  it('quote the search', () => {
    const filters = { ...emptyListingFilters, search: 'khamrah' };

    expect(listingTitle(filters, null)).toBe('Perfumes: “khamrah”');
    expect(listingDescription(filters, null)).toContain('que coinciden con “khamrah”');
  });

  it('shorten a very long search', () => {
    const title = listingTitle({ ...emptyListingFilters, search: 'a'.repeat(200) }, null);

    expect(title.length).toBeLessThan(80);
    expect(title).toContain('…');
  });
});
