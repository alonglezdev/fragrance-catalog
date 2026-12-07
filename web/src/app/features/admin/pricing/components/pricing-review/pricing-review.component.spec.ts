import { render, screen } from '@testing-library/angular';
import { pricingRule } from '../../../../../../testing/pricing';
import { PricingPreviewItem } from '../../../../../core/api/api-models';
import { PricingReview } from '../../data-access/pricing.store';
import { PricingReviewComponent } from './pricing-review.component';

const rule = pricingRule({ action: 'AddAmount', value: 200 });

const item = (overrides: Partial<PricingPreviewItem>): PricingPreviewItem => ({
  productId: 'p-1',
  name: 'Khamrah EDP 100ml Unisex',
  brandName: 'Lattafa',
  cost: 800,
  currentPrice: 1000,
  proposedPrice: 1000,
  currentCompareAtPrice: null,
  proposedCompareAtPrice: null,
  proposedProfit: 200,
  isLowProfit: false,
  ...overrides,
});

describe('PricingReviewComponent', () => {
  const renderReview = (changes: PricingPreviewItem[], isOffer: boolean) => {
    const review: PricingReview = {
      change: {
        kind: 'ruleChange',
        rule: { ...rule, showAsOffer: !isOffer },
        change: {
          action: 'AddAmount',
          value: 200,
          startsAt: null,
          endsAt: null,
          showAsOffer: isOffer,
        },
      },
      preview: { productCount: 10, changedCount: changes.length, changes },
    };
    return render(PricingReviewComponent, {
      inputs: { review, minProfit: 150, now: new Date(2026, 11, 3) },
    });
  };

  it('says a perfume with the same price is now shown as an offer, with the crossed-out price, and counts it', async () => {
    await renderReview([item({ proposedCompareAtPrice: 1200 })], true);

    expect(screen.getByRole('heading', { name: 'Cambia 1 perfume' })).toBeTruthy();
    expect(screen.getByText('Mismo precio, ahora se muestra como oferta')).toBeTruthy();
    const crossedOut = screen.getByText('Precio anterior').nextElementSibling;
    expect(crossedOut?.tagName).toBe('S');
    expect(crossedOut?.textContent).toBe('$1,200');
    expect(screen.queryByText('Precio actual')).toBeNull();
  });

  it('says a perfume with the same price is no longer shown as an offer, without a crossed-out price', async () => {
    await renderReview([item({ currentCompareAtPrice: 1200 })], false);

    expect(screen.getByRole('heading', { name: 'Cambia 1 perfume' })).toBeTruthy();
    expect(screen.getByText('Ya no se muestra como oferta')).toBeTruthy();
    expect(screen.queryByText('Precio anterior')).toBeNull();
    expect(screen.queryByText('$1,200')).toBeNull();
  });

  it('keeps showing the price before and after for a perfume whose price changes', async () => {
    await renderReview([item({ proposedPrice: 900, proposedCompareAtPrice: 1000 })], true);

    expect(screen.getByText('Precio actual')).toBeTruthy();
    expect(screen.queryByText('Mismo precio, ahora se muestra como oferta')).toBeNull();
    expect(screen.getByText('$900')).toBeTruthy();
  });
});
