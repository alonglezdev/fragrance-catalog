import { giftSetText, perfumeColumns, perfumeText } from './perfume-text';

describe('perfume text', () => {
  const eros = { displayName: 'Eros EDT', sizeMl: 100, gender: 'Women', pieceCount: null } as const;

  it('gives the size and the audience as separate columns', () => {
    expect(perfumeColumns(eros)).toEqual(['100 ml', 'Dama']);
    expect(perfumeColumns({ ...eros, gender: 'Men' })).toEqual(['100 ml', 'Caballero']);
  });

  it('leaves out what is unknown', () => {
    expect(perfumeColumns({ sizeMl: null, gender: 'Unisex' })).toEqual(['Unisex']);
    expect(perfumeColumns({ sizeMl: 50, gender: 'Unspecified' })).toEqual(['50 ml']);
    expect(perfumeColumns({ sizeMl: null, gender: 'Unspecified' })).toEqual([]);
  });

  it('says how many pieces a gift set has', () => {
    expect(giftSetText(3)).toBe('Estuche de 3 piezas');
    expect(giftSetText(1)).toBe('Estuche de 1 pieza');
  });

  it('names a perfume in one line', () => {
    expect(perfumeText(eros)).toBe('Eros EDT 100 ml Dama');
    expect(perfumeText({ ...eros, sizeMl: null, gender: 'Unspecified' })).toBe('Eros EDT');
  });

  it('tells apart in one line two gift sets that differ only in their pieces', () => {
    expect(perfumeText({ ...eros, pieceCount: 3 })).toBe(
      'Eros EDT 100 ml Dama, estuche de 3 piezas',
    );
  });
});
