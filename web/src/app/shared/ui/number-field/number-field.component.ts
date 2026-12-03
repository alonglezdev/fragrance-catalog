import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { FieldLabelComponent } from '../field/field-label.component';
import { FieldMessagesComponent } from '../field/field-messages.component';
import { controlClasses, FormFieldBase } from '../field/form-field-base';

/** Number field with label, help text, error and an optional unit such as $, % or ms. Empty means null. */
@Component({
  selector: 'app-number-field',
  imports: [FieldLabelComponent, FieldMessagesComponent],
  templateUrl: './number-field.component.html',
  host: { class: 'flex flex-col gap-1.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberFieldComponent extends FormFieldBase implements FormValueControl<number | null> {
  /** Number in the field, or null when it is empty. */
  readonly value = model<number | null>(null);
  /** Smallest value allowed; bound by Signal Forms when the schema sets one. */
  readonly min = input<number>();
  /** Largest value allowed; bound by Signal Forms when the schema sets one. */
  readonly max = input<number>();
  /** Increment of the arrows; use 0.01 for money. */
  readonly step = input<number | 'any'>('any');
  /** Unit shown before the number, such as $. */
  readonly prefix = input<string>();
  /** Unit shown after the number, such as % or ms. */
  readonly suffix = input<string>();

  protected readonly classes = `${controlClasses} tabular-nums`;

  protected updateValue(event: Event): void {
    const typedNumber = (event.target as HTMLInputElement).valueAsNumber;
    this.value.set(Number.isNaN(typedNumber) ? null : typedNumber);
  }
}
