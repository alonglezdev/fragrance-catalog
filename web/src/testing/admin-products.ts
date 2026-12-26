import { AdminProduct } from '../app/core/api/api-models';

export function adminProduct(overrides: Partial<AdminProduct> = {}): AdminProduct {
  return {
    id: 'p-1',
    name: 'Khamrah EDP 100ml Unisex',
    displayName: 'Khamrah EDP',
    brandId: 'b-lattafa',
    brandName: 'Lattafa',
    gender: 'Unisex',
    sizeMl: 100,
    pieceCount: null,
    cost: 600,
    salePrice: 1200,
    compareAtPrice: null,
    profit: 600,
    isLowProfit: false,
    appliedRuleType: 'BaseRange',
    appliedRuleId: 'r-1',
    productExceptionId: null,
    isAvailable: true,
    isHidden: false,
    isFeatured: false,
    isDiscontinued: false,
    mainImageUrl: null,
    ...overrides,
  };
}
