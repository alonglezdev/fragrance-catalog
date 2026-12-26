import { perfumeDetails, perfumeText } from './perfume-text';

describe('perfume text', () => {
  const eros = { displayName: 'Eros EDT', sizeMl: 100, gender: 'Women' } as const;

  it('writes the size and the audience', () => {
    expect(perfumeDetails(eros)).toBe('100 ml · Dama');
    expect(perfumeDetails({ ...eros, gender: 'Men' })).toBe('100 ml · Caballero');
  });

  it('leaves out what is unknown', () => {
    expect(perfumeDetails({ sizeMl: null, gender: 'Unisex' })).toBe('Unisex');
    expect(perfumeDetails({ sizeMl: 50, gender: 'Unspecified' })).toBe('50 ml');
    expect(perfumeDetails({ sizeMl: null, gender: 'Unspecified' })).toBe('');
  });

  it('names a perfume in one line', () => {
    expect(perfumeText(eros)).toBe('Eros EDT 100 ml Dama');
    expect(perfumeText({ ...eros, sizeMl: null, gender: 'Unspecified' })).toBe('Eros EDT');
  });
});
