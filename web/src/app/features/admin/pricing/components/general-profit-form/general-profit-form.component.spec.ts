import { fireEvent, render, screen, within } from '@testing-library/angular';
import { pricingConfiguration } from '../../../../../../testing/pricing';
import { PricingSettings } from '../../../../../core/api/api-models';
import { ErrorMessage } from '../../../../../core/errors/error-messages';
import { PricingChange } from '../../data-access/pricing-change';
import { GeneralProfitFormComponent } from './general-profit-form.component';

const { settings, ranges } = pricingConfiguration();

describe('GeneralProfitFormComponent', () => {
  const renderForm = async (
    overrides: { settings?: PricingSettings; errors?: readonly ErrorMessage[] } = {},
  ) => {
    const requested: PricingChange[] = [];
    await render(GeneralProfitFormComponent, {
      inputs: { settings, ranges, ...overrides },
      on: { reviewRequested: (change: PricingChange) => requested.push(change) },
    });
    return requested;
  };

  const ask = () => fireEvent.click(screen.getByRole('button', { name: 'Revisar cambios' }));

  it('writes each range as a sentence and proposes the whole table for review', async () => {
    const requested = await renderForm();

    expect(screen.getByLabelText('Costo desde, rango 2')).toHaveProperty('value', '500');
    expect(screen.getByLabelText('Costo hasta, rango 2')).toHaveProperty('value', '1000');
    ask();

    expect(requested).toEqual([
      {
        kind: 'general',
        settings,
        ranges: ranges.map(({ minCost, maxCost, action, value }) => ({
          minCost,
          maxCost,
          action,
          value,
        })),
      },
    ]);
  });

  it('marks the row each error of the API belongs to, and puts the errors of the table above it', async () => {
    await renderForm({
      errors: [
        { code: 'RangesHaveGap', message: 'Hay un hueco entre rangos.', position: null },
        { code: 'NegativeAmount', message: 'El monto no puede ser negativo.', position: 2 },
      ],
    });

    const third = screen.getByRole('group', { name: 'Rango 3' });
    expect(third.getAttribute('aria-invalid')).toBe('true');
    expect(within(third).getByText('El monto no puede ser negativo.')).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Rango 1' }).getAttribute('aria-invalid')).toBe(
      'false',
    );
    expect(within(screen.getByRole('alert')).getByText('Hay un hueco entre rangos.')).toBeTruthy();
  });

  it('does not ask for the review while a range has an empty field', async () => {
    const requested = await renderForm();

    fireEvent.click(screen.getByRole('button', { name: 'Agregar rango' }));
    ask();

    expect(requested).toEqual([]);
    expect(
      within(screen.getByRole('group', { name: 'Rango 4' })).getByText('Escribe un valor.'),
    ).toBeTruthy();
  });

  it('removes a range', async () => {
    await renderForm();

    fireEvent.click(screen.getByRole('button', { name: 'Quitar rango 3' }));

    expect(screen.queryByRole('group', { name: 'Rango 3' })).toBeNull();
  });

  it('explains the percent with an example that follows what is typed', async () => {
    const requested = await renderForm({
      settings: { ...settings, activeBaseStrategy: 'Percent', basePercent: 50 },
    });

    expect(
      screen.getByText(
        'Con 50%, a un perfume que te cuesta $1,000 le sumas $500 de ganancia, y se vende en $1,500.',
      ),
    ).toBeTruthy();
    fireEvent.input(screen.getByLabelText('Porcentaje de ganancia'), { target: { value: '40' } });
    expect(screen.getByText(/^Con 40%/)).toBeTruthy();
    ask();

    expect(requested[0]).toMatchObject({
      kind: 'general',
      settings: { activeBaseStrategy: 'Percent', basePercent: 40 },
      ranges: null,
    });
  });
});
