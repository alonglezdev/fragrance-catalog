import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';
import { FieldMessagesComponent } from '../field/field-messages.component';
import { FormFieldBase } from '../field/form-field-base';

/**
 * Native checkbox with its label to the right, help text and error. The whole line is the label and is 44 px high, so it
 * is easy to touch on a phone. Works with `[formField]` or `[(checked)]`.
 */
@Component({
  selector: 'app-checkbox',
  imports: [FieldMessagesComponent],
  template: `
    <label class="flex min-h-11 cursor-pointer items-center gap-3 has-disabled:cursor-not-allowed">
      <input
        type="checkbox"
        [id]="controlId"
        [checked]="checked()"
        [disabled]="disabled()"
        [required]="required()"
        [attr.name]="name() || null"
        [attr.aria-invalid]="ariaInvalid()"
        [attr.aria-describedby]="describedBy()"
        class="size-5 shrink-0 accent-primary disabled:cursor-not-allowed"
        (change)="updateChecked($event)"
        (blur)="touch.emit()"
      />
      <span class="text-body text-ink">{{ label() }}</span>
    </label>
    <app-field-messages
      [hint]="hint()"
      [hintId]="hintId"
      [error]="displayedError()"
      [errorId]="errorId"
    />
  `,
  host: { class: 'flex flex-col gap-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxComponent extends FormFieldBase implements FormCheckboxControl {
  /** Whether the box is ticked. */
  readonly checked = model(false);

  protected updateChecked(event: Event): void {
    this.checked.set((event.target as HTMLInputElement).checked);
  }
}
