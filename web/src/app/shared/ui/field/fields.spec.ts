import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { render, screen, fireEvent } from '@testing-library/angular';
import { CheckboxComponent } from '../checkbox/checkbox.component';
import { NumberFieldComponent } from '../number-field/number-field.component';
import { SelectFieldComponent } from '../select-field/select-field.component';
import { TextFieldComponent } from '../text-field/text-field.component';
import { TextareaFieldComponent } from '../textarea-field/textarea-field.component';
import { ToggleComponent } from '../toggle/toggle.component';

const describedTextOf = (element: HTMLElement): string =>
  (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
    .join(' | ');

@Component({
  selector: 'app-store-name-host',
  imports: [TextFieldComponent, FormField],
  template: '<app-text-field label="Nombre" [formField]="storeForm.storeName" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StoreNameHost {
  private readonly model = signal({ storeName: '' });
  protected readonly storeForm = form(this.model, (path) =>
    required(path.storeName, { message: 'Escribe el nombre.' }),
  );
}

describe('form fields', () => {
  it('labels the text field and describes it with its help text', async () => {
    await render(`<app-text-field label="Nombre de la tienda" hint="Hasta 80 caracteres." />`, {
      imports: [TextFieldComponent],
    });

    const input = screen.getByLabelText('Nombre de la tienda');
    expect(describedTextOf(input)).toBe('Hasta 80 caracteres.');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('marks the field invalid and associates the error the API reported', async () => {
    await render(
      `<app-text-field label="WhatsApp" hint="Con lada." error="El número no es válido." />`,
      {
        imports: [TextFieldComponent],
      },
    );

    const input = screen.getByLabelText('WhatsApp');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(describedTextOf(input)).toBe('Con lada. | El número no es válido.');
  });

  it('updates the value as the user types', async () => {
    const { fixture } = await render(`<app-text-field label="Correo" [(value)]="email" />`, {
      imports: [TextFieldComponent],
      componentProperties: { email: signal('') },
    });

    fireEvent.input(screen.getByLabelText('Correo'), { target: { value: 'ana@example.com' } });

    expect((fixture.componentInstance as unknown as { email: () => string }).email()).toBe(
      'ana@example.com',
    );
  });

  it('shows the validation error of Signal Forms only after the user leaves the field', async () => {
    await render(StoreNameHost);
    const input = screen.getByLabelText(/Nombre/);
    expect(screen.queryByText('Escribe el nombre.')).toBeNull();

    fireEvent.blur(input);

    expect(await screen.findByText('Escribe el nombre.')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input).toHaveProperty('required', true);
  });

  it('can be disabled', async () => {
    await render(`<app-text-field label="Correo" [disabled]="true" />`, {
      imports: [TextFieldComponent],
    });

    expect(screen.getByLabelText('Correo')).toHaveProperty('disabled', true);
  });

  it('turns an empty number field into null and a typed one into a number', async () => {
    const amount = signal<number | null>(5);
    await render(`<app-number-field label="Monto" suffix="$" [(value)]="amount" />`, {
      imports: [NumberFieldComponent],
      componentProperties: { amount },
    });
    const input = screen.getByLabelText('Monto');

    fireEvent.input(input, { target: { value: '' } });
    expect(amount()).toBeNull();

    fireEvent.input(input, { target: { value: '12.5' } });
    expect(amount()).toBe(12.5);
  });

  it('shows the prefix inside the number field without adding it to the name', async () => {
    await render(`<app-number-field label="Desde" prefix="$" [hasStepArrows]="false" />`, {
      imports: [NumberFieldComponent],
    });
    const input = screen.getByRole('spinbutton', { name: 'Desde' });

    expect(input.parentElement?.textContent?.trim()).toBe('$');
    expect(input.getAttribute('inputmode')).toBe('decimal');
    expect(input.className).toContain('[appearance:textfield]');
  });

  it('keeps the step arrows of a number field unless they are turned off', async () => {
    await render(`<app-number-field label="Pausa" suffix="ms" />`, {
      imports: [NumberFieldComponent],
    });

    expect(screen.getByRole('spinbutton', { name: 'Pausa' }).className).not.toContain(
      '[appearance:textfield]',
    );
  });

  it('lets the user pick an option in a select field', async () => {
    const gender = signal('');
    await render(
      `<app-select-field label="Género" emptyOptionLabel="Todos" [options]="options" [(value)]="gender" />`,
      {
        imports: [SelectFieldComponent],
        componentProperties: { gender, options: [{ value: 'Men', label: 'Caballero' }] },
      },
    );

    fireEvent.change(screen.getByRole('combobox', { name: 'Género' }), {
      target: { value: 'Men' },
    });

    expect(gender()).toBe('Men');
    expect(screen.getByRole('option', { name: 'Todos' })).toBeTruthy();
  });

  it('counts the characters of a textarea with a limit', async () => {
    await render(`<app-textarea-field label="Mensaje" value="Hola" [maxLength]="500" />`, {
      imports: [TextareaFieldComponent],
    });

    expect(screen.getByText('4 / 500')).toBeTruthy();
  });

  it('ticks a checkbox', async () => {
    const isIncluded = signal(false);
    await render(`<app-checkbox label="Incluir descontinuados" [(checked)]="isIncluded" />`, {
      imports: [CheckboxComponent],
      componentProperties: { isIncluded },
    });

    fireEvent.click(screen.getByRole('checkbox', { name: 'Incluir descontinuados' }));

    expect(isIncluded()).toBe(true);
  });

  it('exposes the toggle as a switch', async () => {
    const isEnabled = signal(true);
    await render(`<app-toggle label="Sync automático" [(checked)]="isEnabled" />`, {
      imports: [ToggleComponent],
      componentProperties: { isEnabled },
    });
    const toggle = screen.getByRole('switch', { name: 'Sync automático' });
    expect(toggle).toHaveProperty('checked', true);

    fireEvent.click(toggle);

    expect(isEnabled()).toBe(false);
  });

  it('keeps a disabled toggle from changing', async () => {
    await render(`<app-toggle label="Sync automático" [disabled]="true" />`, {
      imports: [ToggleComponent],
    });

    expect(screen.getByRole('switch', { name: 'Sync automático' })).toHaveProperty(
      'disabled',
      true,
    );
  });
});
