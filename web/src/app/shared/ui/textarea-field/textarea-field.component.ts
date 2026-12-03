import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { FieldLabelComponent } from '../field/field-label.component';
import { FieldMessagesComponent } from '../field/field-messages.component';
import { controlClasses, FormFieldBase } from '../field/form-field-base';

/** Multi-line text field with label, help text, error and, when there is a limit, a character count. */
@Component({
  selector: 'app-textarea-field',
  imports: [FieldLabelComponent, FieldMessagesComponent],
  templateUrl: './textarea-field.component.html',
  host: { class: 'flex flex-col gap-1.5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaFieldComponent extends FormFieldBase implements FormValueControl<string> {
  /** Text in the field. */
  readonly value = model('');
  /** Visible lines before it scrolls. */
  readonly rows = input(4);
  /** Longest text allowed; shows a character count when set. */
  readonly maxLength = input<number>();

  protected readonly classes = `${controlClasses} resize-y`;
  protected readonly characterCount = computed(() => {
    const limit = this.maxLength();
    return limit === undefined ? null : `${this.value().length} / ${limit}`;
  });

  protected updateValue(event: Event): void {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }
}
