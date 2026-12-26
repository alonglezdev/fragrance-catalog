import { adminProduct } from '../../../../../testing/admin-products';
import { pricingRule } from '../../../../../testing/pricing';
import {
  changeOfDraft,
  ExceptionDraft,
  exampleChangeOf,
  exampleProductOf,
  offerAvailabilityOf,
  previewedCompareAtPrice,
  previewedPrice,
} from './exception-draft';

const draft: ExceptionDraft = {
  scope: 'Brand',
  targetId: 'b-1',
  target: { targetName: 'Rasasi', targetSizeMl: null, targetGender: null, targetPieceCount: null },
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
      target: {
        targetName: 'Rasasi',
        targetSizeMl: null,
        targetGender: null,
        targetPieceCount: null,
      },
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
      adminProduct({ id: 'own', brandId: 'b-1', appliedRuleType: 'ProductRule' }),
      adminProduct({ id: 'hidden', brandId: 'b-1', isHidden: true }),
      adminProduct({ id: 'visible', brandId: 'b-1' }),
      adminProduct({ id: 'other', brandId: 'b-2' }),
    ];

    expect(exampleProductOf(draft, products)?.id).toBe('visible');
    expect(exampleProductOf({ scope: 'Product', targetId: 'other' }, products)?.id).toBe('other');
  });

  it('finds the perfumes of the brand by its id, even when another brand has the same name', () => {
    const products = [
      adminProduct({ id: 'namesake', brandId: 'b-2', brandName: 'Rasasi' }),
      adminProduct({ id: 'of-the-brand', brandId: 'b-1', brandName: 'Rasasi (Emiratos)' }),
    ];

    expect(exampleProductOf(draft, products)?.id).toBe('of-the-brand');
  });

  it('takes the new price from the preview, or today’s when the preview leaves it as it is', () => {
    const product = adminProduct({ id: 'p-1', salePrice: 1200 });
    const preview = {
      productCount: 2,
      changedCount: 1,
      lossCount: 0,
      totalLoss: 0,
      changes: [
        {
          productId: 'p-1',
          name: 'Khamrah',
          displayName: 'Khamrah',
          sizeMl: 100,
          gender: 'Unisex' as const,
          pieceCount: null,
          brandName: 'Lattafa',
          cost: 600,
          currentPrice: 1200,
          proposedPrice: 990,
          currentCompareAtPrice: null,
          proposedCompareAtPrice: 1200,
          proposedProfit: 390,
          isLowProfit: false,
        },
      ],
    };

    expect(previewedPrice(preview, product)).toBe(990);
    expect(previewedPrice({ ...preview, changes: [] }, product)).toBe(1200);
    expect(previewedPrice(undefined, product)).toBeNull();
  });

  it('takes the crossed-out price from the preview, or today’s when the preview leaves the perfume as it is', () => {
    const product = adminProduct({ id: 'p-1', salePrice: 1000, compareAtPrice: 1200 });
    const change = {
      productId: 'p-1',
      name: 'Khamrah',
      displayName: 'Khamrah',
      sizeMl: 100,
      gender: 'Unisex' as const,
      pieceCount: null,
      brandName: 'Lattafa',
      cost: 600,
      currentPrice: 1000,
      proposedPrice: 950,
      currentCompareAtPrice: 1200,
      proposedCompareAtPrice: 1150,
      proposedProfit: 350,
      isLowProfit: false,
    };
    const preview = {
      productCount: 1,
      changedCount: 1,
      lossCount: 0,
      totalLoss: 0,
      changes: [change],
    };

    expect(previewedCompareAtPrice(preview, product)).toBe(1150);
    expect(
      previewedCompareAtPrice(
        { ...preview, changes: [{ ...change, proposedCompareAtPrice: null }] },
        product,
      ),
    ).toBeNull();
    expect(previewedCompareAtPrice({ ...preview, changes: [] }, product)).toBe(1200);
    expect(previewedCompareAtPrice(undefined, product)).toBeNull();
  });

  it('asks the example as an offer, ticked or not, so the preview tells whether the offer would apply', () => {
    expect(exampleChangeOf({ ...draft, showAsOffer: false }, null)).toMatchObject({
      kind: 'newRule',
      rule: { showAsOffer: true },
    });
    expect(exampleChangeOf({ ...draft, value: null }, null)).toBeNull();
  });

  it('allows the offer when any perfume the exception prices would get a crossed-out price', () => {
    const example = adminProduct({ id: 'example', compareAtPrice: null });
    const other = adminProduct({ id: 'other', compareAtPrice: null });
    const change = {
      productId: 'other',
      name: 'Asad',
      displayName: 'Asad',
      sizeMl: 100,
      gender: 'Unisex' as const,
      pieceCount: null,
      brandName: 'Lattafa',
      cost: 600,
      currentPrice: 1200,
      proposedPrice: 990,
      currentCompareAtPrice: null,
      proposedCompareAtPrice: 1200,
      proposedProfit: 390,
      isLowProfit: false,
    };
    const preview = {
      productCount: 2,
      changedCount: 1,
      lossCount: 0,
      totalLoss: 0,
      changes: [change],
    };

    expect(offerAvailabilityOf([example, other], preview)).toBe(true);
    expect(offerAvailabilityOf([example], preview)).toBe(false);
    expect(offerAvailabilityOf([example, other], undefined)).toBeNull();
    expect(offerAvailabilityOf([], preview)).toBeNull();
  });
});
