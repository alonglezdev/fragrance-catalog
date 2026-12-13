import { groupBrandsByInitial } from './brand-index';

const brand = (name: string) => ({ slug: name.toLowerCase(), name });

describe('groupBrandsByInitial', () => {
  it('groups the brands by first letter from A to Z, each group by name', () => {
    const groups = groupBrandsByInitial([brand('Lattafa'), brand('Armaf'), brand('Afnan')]);

    expect(groups.map((group) => group.initial)).toEqual(['A', 'L']);
    expect(groups[0]?.brands.map((member) => member.name)).toEqual(['Afnan', 'Armaf']);
  });

  it('puts a brand that starts with an accent under its plain letter', () => {
    const groups = groupBrandsByInitial([brand('Émile'), brand('Escada')]);

    expect(groups).toEqual([{ initial: 'E', brands: [brand('Émile'), brand('Escada')] }]);
  });

  it('puts brands that start with a number at the end', () => {
    const groups = groupBrandsByInitial([brand('4711'), brand('Zara')]);

    expect(groups.map((group) => group.initial)).toEqual(['Z', '#']);
  });

  it('returns no groups when there are no brands', () => {
    expect(groupBrandsByInitial([])).toEqual([]);
  });
});
