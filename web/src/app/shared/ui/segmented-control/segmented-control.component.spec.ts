import { fireEvent, render, screen } from '@testing-library/angular';
import { SegmentedControlComponent, SegmentedOption } from './segmented-control.component';

const options: SegmentedOption[] = [
  { value: 'AddAmount', label: '$', accessibleLabel: 'pesos' },
  { value: 'AddPercent', label: '%', accessibleLabel: 'porcentaje' },
];

describe('SegmentedControlComponent', () => {
  it('shows the choices as radio buttons of one named group, with the current one chosen', async () => {
    await render(SegmentedControlComponent, {
      inputs: { label: 'Pesos o porcentaje, rango 1', options, value: 'AddAmount' },
    });

    expect(screen.getByRole('radiogroup', { name: 'Pesos o porcentaje, rango 1' })).toBeTruthy();
    expect((screen.getByRole('radio', { name: 'pesos' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('radio', { name: 'porcentaje' }) as HTMLInputElement).checked).toBe(
      false,
    );
  });

  it('takes the value of the choice picked', async () => {
    const { fixture } = await render(SegmentedControlComponent, {
      inputs: { label: 'Unidad', options, value: 'AddAmount' },
    });

    fireEvent.click(screen.getByRole('radio', { name: 'porcentaje' }));

    expect(fixture.componentInstance.value()).toBe('AddPercent');
  });
});
