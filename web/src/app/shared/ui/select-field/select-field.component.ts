import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { FieldLabelComponent } from '../field/field-label.component';
import { FieldMessagesComponent } from '../field/field-messages.component';
import { controlClasses, FormFieldBase } from '../field/form-field-base';

/** One choice of a select field. */
export interface SelectOption {
  /** Value stored when the option is chosen. */
  readonly value: string;
  /** Text the user sees. */
  readonly label: string;
}

/** Native select with label, help text and error. Works with `[formField]` or `[(value)]`. */
@Component({
  selector: 'app-select-field',
  imports: [FieldLabelComponent, FieldMessagesComponent],
  templateUrl: './select-field.component.html',
  host: { class: 'flex flex-col gap-1.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectFieldComponent extends FormFieldBase implements FormValueControl<string> {
  /** Value of the chosen option. */
  readonly value = model('');
  /** Choices, in the order they are shown. */
  readonly options = input.required<readonly SelectOption[]>();
  /** Text of an extra empty first option, such as "Todas"; none when not set. */
  readonly emptyOptionLabel = input<string>();

  protected readonly classes = `${controlClasses} appearance-auto`;

  protected updateValue(event: Event): void {
    this.value.set((event.target as HTMLSelectElement).value);
  }
}
