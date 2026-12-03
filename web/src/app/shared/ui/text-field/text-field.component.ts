import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { FieldLabelComponent } from '../field/field-label.component';
import { FieldMessagesComponent } from '../field/field-messages.component';
import { controlClasses, FormFieldBase } from '../field/form-field-base';

/** Kinds of text a text field accepts. */
export type TextFieldType =
  'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'time' | 'date' | 'datetime-local';

/** Single-line text field with label, help text and error. Works with `[formField]` or `[(value)]`. */
@Component({
  selector: 'app-text-field',
  imports: [FieldLabelComponent, FieldMessagesComponent],
  templateUrl: './text-field.component.html',
  host: { class: 'flex flex-col gap-1.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextFieldComponent extends FormFieldBase implements FormValueControl<string> {
  /** Text in the field. */
  readonly value = model('');
  /** Kind of text, which picks the keyboard on phones. */
  readonly type = input<TextFieldType>('text');
  /** Hint inside the empty field; never a replacement for the label. */
  readonly placeholder = input('');
  /** Autofill hint for the browser, such as email or current-password. */
  readonly autocomplete = input<string>();
  /** Longest text allowed; bound by Signal Forms when the schema sets one. */
  readonly maxLength = input<number>();

  protected readonly classes = controlClasses;

  protected updateValue(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
