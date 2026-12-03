import { AdminProduct } from '../app/core/api/api-models';

export function adminProduct(overrides: Partial<AdminProduct> = {}): AdminProduct {
  return {
    id: 'p-1',
    name: 'Khamrah EDP 100ml Unisex',
    brandName: 'Lattafa',
    cost: 600,
    salePrice: 1200,
    profit: 600,
    isLowProfit: false,
    appliedRuleType: 'BaseRange',
    appliedRuleId: 'r-1',
    isAvailable: true,
    isHidden: false,
    isFeatured: false,
    isDiscontinued: false,
    mainImageUrl: null,
    ...overrides,
  };
}
