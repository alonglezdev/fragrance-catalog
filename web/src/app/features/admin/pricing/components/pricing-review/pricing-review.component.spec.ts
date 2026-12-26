import { fireEvent, render, screen } from '@testing-library/angular';
import { pricingRule } from '../../../../../../testing/pricing';
import { PricingPreviewItem } from '../../../../../core/api/api-models';
import { PricingReview } from '../../data-access/pricing.store';
import { PricingReviewComponent } from './pricing-review.component';

const rule = pricingRule({ action: 'AddAmount', value: 200 });

const item = (overrides: Partial<PricingPreviewItem>): PricingPreviewItem => ({
  productId: 'p-1',
  name: 'Khamrah EDP 100ml Unisex',
  displayName: 'Khamrah EDP',
  sizeMl: 100,
  gender: 'Unisex',
  pieceCount: null,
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
  const onSave = vi.fn();

  beforeEach(() => onSave.mockClear());

  const renderReview = (
    changes: PricingPreviewItem[],
    isOffer: boolean,
    loss = { lossCount: 0, totalLoss: 0 },
  ) => {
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
      preview: {
        productCount: 10,
        changedCount: changes.length,
        ...loss,
        changes,
      },
    };
    return render(PricingReviewComponent, {
      inputs: { review, minProfit: 150, now: new Date(2026, 11, 3) },
      on: { saveRequested: onSave },
    });
  };

  it('names each perfume with its display name, size and audience, not the name of the supplier', async () => {
    await renderReview([item({ proposedPrice: 1100 })], false);

    expect(screen.getAllByText('Khamrah EDP')).toHaveLength(2);
    expect(screen.getAllByText('100 ml')).toHaveLength(2);
    expect(screen.queryByText('Khamrah EDP 100ml Unisex')).toBeNull();
  });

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

  it('marks a price below cost as a loss, in the danger color', async () => {
    await renderReview(
      [item({ proposedPrice: 500, proposedProfit: -300, isLowProfit: true })],
      false,
      {
        lossCount: 1,
        totalLoss: 300,
      },
    );

    const line = screen.getByText('Pierdes $300 con este precio');
    expect(line.className).toContain('text-danger');
  });

  it('asks before saving a loss and saves only after "Sí, vender con pérdida"', async () => {
    await renderReview(
      [item({ proposedPrice: 500, proposedProfit: -300, isLowProfit: true })],
      false,
      {
        lossCount: 1,
        totalLoss: 300,
      },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Guardar excepción' }));
    expect(onSave).not.toHaveBeenCalled();
    const dialog = await screen.findByRole('dialog', { name: '¿Vender con pérdida?' });
    expect(dialog.textContent).toContain(
      '1 perfume se vendería por debajo de su costo. Pierdes $300 en total.',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sí, vender con pérdida' }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('goes back to the review without saving when the loss is reconsidered', async () => {
    await renderReview(
      [item({ proposedPrice: 500, proposedProfit: -300, isLowProfit: true })],
      false,
      {
        lossCount: 1,
        totalLoss: 300,
      },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Guardar excepción' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Revisar de nuevo' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog', { name: '¿Vender con pérdida?' })).toBeNull();
  });

  it('saves right away when no perfume would lose money', async () => {
    await renderReview([item({ proposedPrice: 900, proposedProfit: 100 })], false);

    fireEvent.click(screen.getByRole('button', { name: 'Guardar excepción' }));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
