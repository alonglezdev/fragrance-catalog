import { fireEvent, render, screen, within } from '@testing-library/angular';
import { pricingConfiguration } from '../../../../../../testing/pricing';
import { ErrorMessage } from '../../../../../core/errors/error-messages';
import { PriceRangeEditorComponent } from './price-range-editor.component';

const ranges = pricingConfiguration().ranges;

describe('PriceRangeEditorComponent', () => {
  const renderEditor = (errors: ErrorMessage[] = []) =>
    render(PriceRangeEditorComponent, { inputs: { ranges, errors } });

  const row = (number: number) => screen.getByRole('group', { name: `Rango ${number}` });

  it('marks the exact row of an error with a position', async () => {
    await renderEditor([
      { code: 'NegativeAmount', message: 'El monto no puede ser negativo.', position: 2 },
    ]);

    expect(within(row(3)).getByText('El monto no puede ser negativo.')).toBeTruthy();
    expect(row(3).getAttribute('aria-invalid')).toBe('true');
    expect(row(1).getAttribute('aria-invalid')).toBe('false');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the errors of the whole table above it, not in a row', async () => {
    await renderEditor([
      { code: 'RangesHaveGap', message: 'Hay un hueco entre dos rangos.', position: null },
    ]);

    expect(
      within(screen.getByRole('alert')).getByText('Hay un hueco entre dos rangos.'),
    ).toBeTruthy();
    expect(within(row(1)).queryByText('Hay un hueco entre dos rangos.')).toBeNull();
  });

  it('asks for the preview with the whole table', async () => {
    const { fixture } = await renderEditor();
    const previewRequested = vi.fn();
    fixture.componentInstance.previewRequested.subscribe(previewRequested);

    fireEvent.click(screen.getByRole('button', { name: 'Ver vista previa' }));

    expect(previewRequested).toHaveBeenCalledWith(
      ranges.map((range) => ({
        minCost: range.minCost,
        maxCost: range.maxCost,
        action: range.action,
        value: range.value,
      })),
    );
  });

  it('adds a row that starts where the last one ends and requires its values', async () => {
    const { fixture } = await renderEditor();
    const previewRequested = vi.fn();
    fixture.componentInstance.previewRequested.subscribe(previewRequested);

    fireEvent.click(screen.getByRole('button', { name: 'Agregar rango' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver vista previa' }));

    expect(previewRequested).not.toHaveBeenCalled();
    expect(within(row(4)).getByText('Escribe el costo mínimo.')).toBeTruthy();
    expect(within(row(4)).getByText('Escribe un valor.')).toBeTruthy();
  });

  it('removes a row', async () => {
    await renderEditor();

    fireEvent.click(screen.getByRole('button', { name: 'Quitar rango 2' }));

    expect(screen.queryByRole('group', { name: 'Rango 3' })).toBeNull();
  });
});
