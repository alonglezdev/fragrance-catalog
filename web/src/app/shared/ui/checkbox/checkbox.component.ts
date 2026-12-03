import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';
import { FieldMessagesComponent } from '../field/field-messages.component';
import { FormFieldBase } from '../field/form-field-base';

/** Native checkbox with its label to the right, help text and error. Works with `[formField]` or `[(checked)]`. */
@Component({
  selector: 'app-checkbox',
  imports: [FieldMessagesComponent],
  template: `
    <div class="flex items-start gap-3">
      <input
        type="checkbox"
        [id]="controlId"
        [checked]="checked()"
        [disabled]="disabled()"
        [required]="required()"
        [attr.name]="name() || null"
        [attr.aria-invalid]="ariaInvalid()"
        [attr.aria-describedby]="describedBy()"
        class="mt-0.5 size-5 shrink-0 accent-primary disabled:cursor-not-allowed"
        (change)="updateChecked($event)"
        (blur)="touch.emit()"
      />
      <label [for]="controlId" class="text-body text-ink">{{ label() }}</label>
    </div>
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
