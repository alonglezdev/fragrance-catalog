import {
  giftSetLabel,
  listingDescription,
  listingTitle,
  perfumeFactsLabel,
  perfumePageTitle,
} from './catalog-labels';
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

  it('name the gift sets before the offers', () => {
    const filters = { ...emptyListingFilters, isGiftSetOnly: true, isOnSaleOnly: true };

    expect(listingTitle(filters, null)).toBe('Perfumes en estuche en oferta');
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

describe('perfume facts', () => {
  it('say who it is for and its size', () => {
    expect(
      perfumeFactsLabel({ gender: 'Men', sizeMl: 100, isGiftSet: false, pieceCount: null }),
    ).toBe('Caballero · 100 ml');
  });

  it('name the pieces of a gift set instead of the size of one of them', () => {
    expect(perfumeFactsLabel({ gender: 'Women', sizeMl: 80, isGiftSet: true, pieceCount: 3 })).toBe(
      'Dama · Estuche de 3 piezas',
    );
  });

  it('leave out what is unknown', () => {
    expect(
      perfumeFactsLabel({
        gender: 'Unspecified',
        sizeMl: null,
        isGiftSet: false,
        pieceCount: null,
      }),
    ).toBe('');
  });
});

describe('gift set label', () => {
  it('uses the singular for a set of one piece', () => {
    expect(giftSetLabel(1)).toBe('Estuche de 1 pieza');
    expect(giftSetLabel(4)).toBe('Estuche de 4 piezas');
  });
});

describe('perfume page title', () => {
  it('puts the brand before a name that does not have it', () => {
    expect(perfumePageTitle('Lattafa', 'Yara EDP 100ml Dama')).toBe('Lattafa Yara EDP 100ml Dama');
  });

  it('does not repeat a brand the name already starts with, whatever its case', () => {
    expect(perfumePageTitle('Lattafa', 'LATTAFA Yara EDP 100ml Dama')).toBe(
      'LATTAFA Yara EDP 100ml Dama',
    );
  });
});
