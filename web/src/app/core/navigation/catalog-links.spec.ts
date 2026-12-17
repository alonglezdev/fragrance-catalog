import { narrowsOnlyBy } from './catalog-links';

describe('narrowsOnlyBy', () => {
  const women = { genero: 'dama' };

  it('matches when the filter is the only one in the address', () => {
    expect(narrowsOnlyBy(women, { genero: 'dama' })).toBe(true);
  });

  it('ignores the order and the page, which do not narrow the listing', () => {
    expect(narrowsOnlyBy(women, { genero: 'dama', orden: 'precio-asc', pagina: '2' })).toBe(true);
  });

  it('does not match when another filter narrows the listing too', () => {
    expect(narrowsOnlyBy(women, { genero: 'dama', oferta: 'si' })).toBe(false);
    expect(narrowsOnlyBy(women, { genero: 'dama', 'precio-max': '1500' })).toBe(false);
  });

  it('does not match a search on top of the filter', () => {
    expect(narrowsOnlyBy(women, { genero: 'dama', q: 'khamrah' })).toBe(false);
  });

  it('does not match another value or a listing without filters', () => {
    expect(narrowsOnlyBy(women, { genero: 'caballero' })).toBe(false);
    expect(narrowsOnlyBy(women, {})).toBe(false);
  });
});
