import { fireEvent, render, screen } from '@testing-library/angular';
import { adminProduct } from '../../../../../../testing/admin-products';
import { pricingRule } from '../../../../../../testing/pricing';
import { endsAtOf } from '../../data-access/rule-dates';
import { PricingRuleFormComponent } from './pricing-rule-form.component';

const products = [
  adminProduct({ id: 'p-7', name: 'Asad', brandName: 'Lattafa' }),
  adminProduct({ id: 'p-8', name: 'Idôle', brandName: 'Lancôme' }),
];

describe('PricingRuleFormComponent', () => {
  it('creates a rule for the perfume found with the search', async () => {
    const { fixture } = await render(PricingRuleFormComponent, { inputs: { products } });
    const previewRequested = vi.fn();
    fixture.componentInstance.previewRequested.subscribe(previewRequested);

    fireEvent.input(screen.getByLabelText('Buscar perfume'), { target: { value: 'idole' } });
    fireEvent.click(await screen.findByRole('button', { name: 'Lancôme Idôle' }));
    fireEvent.input(screen.getByLabelText(/Valor/), { target: { value: '15' } });
    fireEvent.input(screen.getByLabelText(/Hasta/), { target: { value: '2026-12-31' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ver vista previa' }));

    expect(previewRequested).toHaveBeenCalledWith({
      kind: 'newRule',
      rule: {
        scope: 'Product',
        targetId: 'p-8',
        action: 'AddPercent',
        value: 15,
        startsAt: null,
        endsAt: endsAtOf('2026-12-31'),
      },
    });
  });

  it('asks for the perfume and the value before the preview', async () => {
    const { fixture } = await render(PricingRuleFormComponent, { inputs: { products } });
    const previewRequested = vi.fn();
    fixture.componentInstance.previewRequested.subscribe(previewRequested);

    fireEvent.click(screen.getByRole('button', { name: 'Ver vista previa' }));

    expect(previewRequested).not.toHaveBeenCalled();
    expect(screen.getByText('Elige la marca o el perfume de la regla.')).toBeTruthy();
    expect(screen.getByText('Escribe un valor.')).toBeTruthy();
  });

  it('changes an existing rule without touching its target', async () => {
    const { fixture } = await render(PricingRuleFormComponent, {
      inputs: { products, rule: pricingRule({ targetId: 'p-7' }), targetName: 'Lattafa Asad' },
    });
    const previewRequested = vi.fn();
    fixture.componentInstance.previewRequested.subscribe(previewRequested);

    expect(screen.getByText('Perfume: Lattafa Asad')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ver vista previa' }));

    expect(previewRequested).toHaveBeenCalledWith({
      kind: 'ruleChange',
      ruleId: 'rule-1',
      change: { action: 'AddPercent', value: 20, startsAt: null, endsAt: null },
    });
  });
});
