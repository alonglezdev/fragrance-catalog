import { fireEvent, render, screen, within } from '@testing-library/angular';
import { pricingConfiguration } from '../../../../../../testing/pricing';
import { ErrorMessage } from '../../../../../core/errors/error-messages';
import { rangeDraftsOf } from '../../data-access/range-drafts';
import { PriceRangeEditorComponent } from './price-range-editor.component';

const rows = rangeDraftsOf(pricingConfiguration().ranges);

describe('PriceRangeEditorComponent', () => {
  const renderEditor = (errors: ErrorMessage[] = []) =>
    render(PriceRangeEditorComponent, { inputs: { rows, errors } });

  const summary = (number: number) =>
    screen.getByRole('button', { name: new RegExp(`^Rango ${number}:`) });

  it('folds each range into one line that says what it does', async () => {
    await renderEditor();

    expect(summary(1).textContent).toMatch(/De \$0 a menos de \$500\s*→\s*\+ \$200/);
    expect(summary(2).textContent).toMatch(/De \$500 a menos de \$1,000\s*→\s*\+ 30%/);
    expect(summary(3).textContent).toMatch(/De \$1,000 en adelante\s*→\s*\+ 25%/);
    expect(summary(1).getAttribute('aria-expanded')).toBe('false');
    expect(summary(1).getAttribute('aria-controls')).toBe('rango-1');
  });

  it('opens a range to edit it when its line is tapped, and folds it again', async () => {
    await renderEditor();

    fireEvent.click(summary(2));

    expect(summary(2).getAttribute('aria-expanded')).toBe('true');
    expect(summary(1).getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(summary(2));
    expect(summary(2).getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps open the range with an error of the API', async () => {
    await renderEditor([
      { code: 'NegativeAmount', message: 'El monto no puede ser negativo.', position: 2 },
    ]);

    expect(summary(3).getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(summary(3));
    expect(summary(3).getAttribute('aria-expanded')).toBe('true');
    expect(summary(1).getAttribute('aria-expanded')).toBe('false');
  });

  it('opens a new range so it can be filled in', async () => {
    await renderEditor();

    fireEvent.click(screen.getByRole('button', { name: 'Agregar rango' }));

    expect(summary(4).getAttribute('aria-expanded')).toBe('true');
    expect(summary(4).textContent).toMatch(/De … en adelante\s*→\s*\+ …/);
  });

  it('switches a range between pesos and percent with the segmented control next to its amount', async () => {
    const { fixture } = await renderEditor();

    const unit = screen.getByRole('radiogroup', { name: 'Pesos o porcentaje, rango 1' });
    fireEvent.click(within(unit).getByRole('radio', { name: 'porcentaje' }));
    await fixture.whenStable();

    expect(
      (within(unit).getByRole('radio', { name: 'porcentaje' }) as HTMLInputElement).checked,
    ).toBe(true);
    expect(summary(1).textContent).toMatch(/→\s*\+ 200%/);
  });
});
