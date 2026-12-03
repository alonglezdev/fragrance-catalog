import { pricingRule } from '../../../../../testing/pricing';
import { previewRequestOf, sourceOf } from './pricing-change';

describe('pricing change', () => {
  it('previews switching a rule on as creating the same rule', () => {
    const rule = pricingRule({ isActive: false, startsAt: '2026-12-01T06:00:00.000Z' });

    expect(previewRequestOf({ kind: 'activateRule', rule })).toEqual({
      newRule: {
        scope: 'Product',
        targetId: 'p-1',
        action: 'AddPercent',
        value: 20,
        startsAt: '2026-12-01T06:00:00.000Z',
        endsAt: null,
      },
    });
  });

  it('previews switching a rule off as the same rule ending now', () => {
    const now = new Date('2026-12-02T18:00:00.000Z');

    expect(previewRequestOf({ kind: 'deactivateRule', rule: pricingRule(), now })).toEqual({
      ruleChange: {
        ruleId: 'rule-1',
        action: 'AddPercent',
        value: 20,
        startsAt: null,
        endsAt: '2026-12-02T18:00:00.000Z',
      },
    });
  });

  it('sends the errors of a rule switch to the rules', () => {
    expect(sourceOf({ kind: 'activateRule', rule: pricingRule() })).toBe('rule');
  });
});
