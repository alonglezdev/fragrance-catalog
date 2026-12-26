import { PricingConfiguration, PricingRule } from '../app/core/api/api-models';

export function pricingRule(overrides: Partial<PricingRule> = {}): PricingRule {
  return {
    id: 'rule-1',
    scope: 'Product',
    targetId: 'p-1',
    targetName: 'Khamrah EDP',
    targetSizeMl: 100,
    targetGender: 'Unisex',
    targetPieceCount: null,
    action: 'AddPercent',
    value: 20,
    startsAt: null,
    endsAt: null,
    showAsOffer: false,
    isActive: true,
    createdAt: '2026-11-01T00:00:00Z',
    ...overrides,
  };
}

export function pricingConfiguration(
  overrides: Partial<PricingConfiguration> = {},
): PricingConfiguration {
  return {
    settings: {
      activeBaseStrategy: 'Ranges',
      basePercent: 30,
      roundingMode: 'UpToNearestTen',
      minProfit: 150,
      costChangeAlertPercent: 10,
    },
    ranges: [
      { id: 'a', minCost: 0, maxCost: 500, action: 'AddAmount', value: 200 },
      { id: 'b', minCost: 500, maxCost: 1000, action: 'AddPercent', value: 30 },
      { id: 'c', minCost: 1000, maxCost: null, action: 'AddPercent', value: 25 },
    ],
    rules: [pricingRule()],
    ...overrides,
  };
}
