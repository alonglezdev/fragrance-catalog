import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';
import { FieldMessagesComponent } from '../field/field-messages.component';
import { FormFieldBase } from '../field/form-field-base';

/** On/off switch for settings that apply right away, built on a native checkbox with the switch role. */
@Component({
  selector: 'app-toggle',
  imports: [FieldMessagesComponent],
  templateUrl: './toggle.component.html',
  host: { class: 'flex flex-col gap-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleComponent extends FormFieldBase implements FormCheckboxControl {
  /** Whether the switch is on. */
  readonly checked = model(false);

  protected updateChecked(event: Event): void {
    this.checked.set((event.target as HTMLInputElement).checked);
  }
}
