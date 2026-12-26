import { fireEvent, render, screen, within } from '@testing-library/angular';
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
  });

  it('says a perfume with the same price is no longer shown as an offer, without a crossed-out price', async () => {
    await renderReview([item({ currentCompareAtPrice: 1200 })], false);

    expect(screen.getByRole('heading', { name: 'Cambia 1 perfume' })).toBeTruthy();
    expect(screen.getByText('Ya no se muestra como oferta')).toBeTruthy();
    expect(screen.queryByText('Precio anterior')).toBeNull();
    expect(screen.queryByText('$1,200')).toBeNull();
  });

  it('shows the price of today and after the change, without crossing out the one of today', async () => {
    const { container } = await renderReview(
      [item({ proposedPrice: 900, proposedCompareAtPrice: 1000 })],
      true,
    );

    const row = within(screen.getByRole('listitem'));
    expect(row.getByText('Hoy').nextElementSibling?.textContent.trim()).toBe('$1,000');
    expect(row.getByText('Después').nextElementSibling?.textContent.trim()).toBe('$900');
    expect(container.querySelector('s')).toBeNull();
    expect(screen.queryByText('Mismo precio, ahora se muestra como oferta')).toBeNull();
    expect(screen.getByText('$900')).toBeTruthy();
  });

  const riskCount = (label: string) => screen.getByText(label).nextElementSibling;

  it('sums up how many perfumes would lose money or earn too little before the list', async () => {
    await renderReview(
      [
        item({ productId: 'a', proposedPrice: 500, proposedProfit: -300, isLowProfit: true }),
        item({ productId: 'b', proposedPrice: 850, proposedProfit: 50, isLowProfit: true }),
        item({ productId: 'c', proposedPrice: 860, proposedProfit: 60, isLowProfit: true }),
        item({ productId: 'd', proposedPrice: 1200, proposedProfit: 400 }),
      ],
      false,
      { lossCount: 1, totalLoss: 300 },
    );

    expect(screen.getByRole('heading', { name: 'Cambian 4 perfumes' })).toBeTruthy();
    expect(riskCount('Con pérdida')?.textContent.trim()).toBe('1');
    expect(riskCount('Con pérdida')?.className).toContain('text-danger');
    expect(riskCount('Con ganancia baja')?.textContent.trim()).toBe('2');
  });

  it('says there is no risk with zeros and without color', async () => {
    await renderReview([item({ proposedPrice: 1100 })], false);

    expect(riskCount('Con pérdida')?.textContent.trim()).toBe('0');
    expect(riskCount('Con pérdida')?.className).not.toContain('text-danger');
    expect(riskCount('Con ganancia baja')?.textContent.trim()).toBe('0');
  });

  it('lists the first 100 changes, says so and shows the rest on request', async () => {
    const changes = Array.from({ length: 130 }, (_, index) =>
      item({ productId: `p-${index}`, proposedPrice: 1100 }),
    );
    await renderReview(changes, false);

    expect(screen.getAllByRole('listitem')).toHaveLength(100);
    expect(screen.getByText('Aquí ves los primeros 100 de 130.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Ver los 30 restantes' }));

    expect(await screen.findAllByText('Khamrah EDP')).toHaveLength(131);
    expect(screen.getAllByRole('listitem')).toHaveLength(130);
    expect(screen.queryByRole('button', { name: /restantes/ })).toBeNull();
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
