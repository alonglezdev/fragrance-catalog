import { pricingRule } from '../../../../../testing/pricing';
import { previewRequestOf, sourceOf } from './pricing-change';

describe('pricing change', () => {
  it('previews switching a rule on by its id', () => {
    const rule = pricingRule({ isActive: false });

    expect(previewRequestOf({ kind: 'activateRule', rule })).toEqual({
      ruleActivation: { ruleId: 'rule-1', isActive: true },
    });
  });

  it('previews switching a rule off by its id', () => {
    expect(previewRequestOf({ kind: 'deactivateRule', rule: pricingRule() })).toEqual({
      ruleActivation: { ruleId: 'rule-1', isActive: false },
    });
  });

  it('sends the errors of a rule switch to the rules', () => {
    expect(sourceOf({ kind: 'activateRule', rule: pricingRule() })).toBe('rule');
  });
});
