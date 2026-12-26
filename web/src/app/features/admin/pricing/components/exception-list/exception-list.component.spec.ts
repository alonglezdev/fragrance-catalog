import { render, screen } from '@testing-library/angular';
import { pricingRule } from '../../../../../../testing/pricing';
import { PricingRule } from '../../../../../core/api/api-models';
import { ExceptionListComponent } from './exception-list.component';

const impact = (overrides: Partial<NonNullable<PricingRule['impact']>>) => ({
  isScheduled: false,
  productCount: 1,
  lossCount: 0,
  totalLoss: 0,
  lowProfitCount: 0,
  ...overrides,
});

describe('ExceptionListComponent', () => {
  const renderList = (rules: PricingRule[]) =>
    render(ExceptionListComponent, { inputs: { rules, now: new Date(2026, 11, 3) } });

  it('names the perfume with its size and audience, and a brand by its name', async () => {
    await renderList([
      pricingRule({}),
      pricingRule({
        id: 'rule-2',
        scope: 'Brand',
        targetName: 'Lattafa',
        targetSizeMl: null,
        targetGender: null,
      }),
    ]);

    expect(screen.getByText('Khamrah EDP')).toBeTruthy();
    expect(screen.getByText('100 ml')).toBeTruthy();
    expect(screen.getByText('Unisex')).toBeTruthy();
    expect(screen.getByText('Lattafa')).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: 'Acciones de la excepción de Khamrah EDP 100 ml Unisex',
      }),
    ).toBeTruthy();
  });

  it('warns in the danger color how much a perfume loses', async () => {
    await renderList([pricingRule({ impact: impact({ lossCount: 1, totalLoss: 1225 }) })]);

    const line = screen.getByText('Pierdes $1,225 en este perfume');
    expect(line.className).toContain('text-danger');
  });

  it('says what a scheduled exception will lose when it starts', async () => {
    await renderList([
      pricingRule({ impact: impact({ isScheduled: true, lossCount: 1, totalLoss: 300 }) }),
    ]);

    expect(screen.getByText('Cuando empiece, pierdes $300 en este perfume')).toBeTruthy();
  });

  it('counts the perfumes of a brand at a loss and those under the minimum, as a warning', async () => {
    await renderList([
      pricingRule({
        scope: 'Brand',
        targetName: 'Lattafa',
        targetSizeMl: null,
        targetGender: null,
        impact: impact({ productCount: 12, lossCount: 2, totalLoss: 450, lowProfitCount: 3 }),
      }),
    ]);

    expect(screen.getByText('Pierdes $450 en 2 perfumes')).toBeTruthy();
    const lowProfit = screen.getByText('3 perfumes más quedan bajo la ganancia mínima');
    expect(lowProfit.className).toContain('text-warning');
  });

  it('shows no warning for an exception that keeps every perfume above the minimum', async () => {
    await renderList([pricingRule({ impact: impact({}) })]);

    expect(screen.queryByText(/Pierdes|ganancia mínima|menos del mínimo/)).toBeNull();
  });
});
