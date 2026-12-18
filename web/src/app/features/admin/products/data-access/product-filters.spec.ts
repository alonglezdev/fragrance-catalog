import { adminProduct } from '../../../../../testing/admin-products';
import {
  brandNamesOf,
  emptyProductFilters,
  filterProducts,
  productListFromQueryParams,
} from './product-filters';

const products = [
  adminProduct({ id: 'khamrah', name: 'Khamrah', brandName: 'Lattafa', gender: 'Unisex' }),
  adminProduct({
    id: 'idole',
    name: 'Idôle',
    brandName: 'Lancôme',
    gender: 'Women',
    isLowProfit: true,
  }),
  adminProduct({ id: 'old', name: 'Asad', brandName: 'Lattafa', isDiscontinued: true }),
];

const idsOf = (list: readonly { id: string }[]) => list.map((product) => product.id);

describe('product filters', () => {
  it('leaves out discontinued products unless asked for them', () => {
    expect(idsOf(filterProducts(products, emptyProductFilters))).toEqual(['khamrah', 'idole']);
    expect(
      idsOf(filterProducts(products, { ...emptyProductFilters, includeDiscontinued: true })),
    ).toEqual(['khamrah', 'idole', 'old']);
  });

  it('searches the name and the brand ignoring case and accents', () => {
    expect(idsOf(filterProducts(products, { ...emptyProductFilters, search: 'IDOLE' }))).toEqual([
      'idole',
    ]);
    expect(
      idsOf(filterProducts(products, { ...emptyProductFilters, search: ' lancome ' })),
    ).toEqual(['idole']);
    expect(
      idsOf(filterProducts(products, { ...emptyProductFilters, search: 'lattafa kham' })),
    ).toEqual(['khamrah']);
  });

  it('filters by brand and by low profit', () => {
    expect(
      idsOf(filterProducts(products, { ...emptyProductFilters, brandName: 'Lattafa' })),
    ).toEqual(['khamrah']);
    expect(
      idsOf(filterProducts(products, { ...emptyProductFilters, isLowProfitOnly: true })),
    ).toEqual(['idole']);
  });

  it('filters by gender', () => {
    expect(idsOf(filterProducts(products, { ...emptyProductFilters, gender: 'Women' }))).toEqual([
      'idole',
    ]);
    expect(idsOf(filterProducts(products, { ...emptyProductFilters, gender: 'Men' }))).toEqual([]);
  });

  it('lists each brand once, in alphabetical order', () => {
    expect(brandNamesOf(products)).toEqual(['Lancôme', 'Lattafa']);
  });
  it('lists only hidden, featured or exception-priced products', () => {
    const decided = [
      adminProduct({ id: 'plain' }),
      adminProduct({ id: 'hidden', isHidden: true }),
      adminProduct({ id: 'featured', isFeatured: true }),
      adminProduct({ id: 'brand', appliedRuleType: 'BrandRule' }),
      adminProduct({ id: 'own', appliedRuleType: 'ProductRule' }),
    ];
    const withState = (state: 'hidden' | 'featured' | 'exception') =>
      idsOf(filterProducts(decided, { ...emptyProductFilters, state }));

    expect(withState('hidden')).toEqual(['hidden']);
    expect(withState('featured')).toEqual(['featured']);
    expect(withState('exception')).toEqual(['brand', 'own']);
  });

  it('lists only the perfumes sold below their cost', () => {
    const priced = [
      adminProduct({ id: 'loss', profit: -20 }),
      adminProduct({ id: 'even', profit: 0 }),
      adminProduct({ id: 'gain', profit: 150 }),
    ];

    expect(idsOf(filterProducts(priced, { ...emptyProductFilters, state: 'loss' }))).toEqual([
      'loss',
    ]);
  });

  it('reads the loss filter from the address the summary links to', () => {
    expect(productListFromQueryParams({ mostrar: 'con-perdida' }).filters.state).toBe('loss');
  });
});
