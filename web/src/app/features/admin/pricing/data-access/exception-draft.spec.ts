import { adminProduct } from '../../../../../testing/admin-products';
import { pricingRule } from '../../../../../testing/pricing';
import { changeOfDraft, ExceptionDraft, exampleProductOf, previewedPrice } from './exception-draft';

const draft: ExceptionDraft = {
  scope: 'Brand',
  targetId: 'b-1',
  targetName: 'Rasasi',
  action: 'AddPercent',
  value: 10,
  startDate: '',
  endDate: '',
  showAsOffer: true,
};

describe('exception draft', () => {
  it('proposes a new exception with the name of its target', () => {
    expect(changeOfDraft(draft, null)).toEqual({
      kind: 'newRule',
      targetName: 'Rasasi',
      rule: {
        scope: 'Brand',
        targetId: 'b-1',
        action: 'AddPercent',
        value: 10,
        startsAt: null,
        endsAt: null,
        showAsOffer: true,
      },
    });
  });

  it('proposes the edit of an existing exception, which keeps its target', () => {
    const rule = pricingRule();

    expect(changeOfDraft({ ...draft, value: 15 }, rule)).toEqual({
      kind: 'ruleChange',
      rule,
      change: { action: 'AddPercent', value: 15, startsAt: null, endsAt: null, showAsOffer: true },
    });
  });

  it('proposes nothing while the value is empty or the dates are wrong', () => {
    expect(changeOfDraft({ ...draft, value: null }, null)).toBeNull();
    expect(
      changeOfDraft({ ...draft, startDate: '2026-12-31', endDate: '2026-12-01' }, null),
    ).toBeNull();
    expect(changeOfDraft({ ...draft, targetId: null }, null)).toBeNull();
  });

  it('uses a perfume of the brand that the brand exception would price, preferring a visible one', () => {
    const products = [
      adminProduct({ id: 'own', brandName: 'Rasasi', appliedRuleType: 'ProductRule' }),
      adminProduct({ id: 'hidden', brandName: 'Rasasi', isHidden: true }),
      adminProduct({ id: 'visible', brandName: 'Rasasi' }),
      adminProduct({ id: 'other', brandName: 'Lattafa' }),
    ];

    expect(exampleProductOf(draft, products)?.id).toBe('visible');
    expect(
      exampleProductOf({ scope: 'Product', targetId: 'other', targetName: null }, products)?.id,
    ).toBe('other');
  });

  it('takes the new price from the preview, or today’s when the preview leaves it as it is', () => {
    const product = adminProduct({ id: 'p-1', salePrice: 1200 });
    const preview = {
      productCount: 2,
      changedCount: 1,
      changes: [
        {
          productId: 'p-1',
          name: 'Khamrah',
          brandName: 'Lattafa',
          cost: 600,
          currentPrice: 1200,
          proposedPrice: 990,
          proposedProfit: 390,
          isLowProfit: false,
        },
      ],
    };

    expect(previewedPrice(preview, product)).toBe(990);
    expect(previewedPrice({ ...preview, changes: [] }, product)).toBe(1200);
    expect(previewedPrice(undefined, product)).toBeNull();
  });
});
