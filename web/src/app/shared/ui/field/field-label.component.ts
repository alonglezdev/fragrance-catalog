import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Label of a field, with a visual mark when it is required. */
@Component({
  selector: 'app-field-label',
  template: `
    <label [for]="controlId()" class="text-small font-medium text-ink">
      {{ text() }}
      @if (required()) {
        <span class="text-danger" aria-hidden="true">*</span>
      }
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldLabelComponent {
  /** Visible text of the label. */
  readonly text = input.required<string>();
  /** Id of the control the label names. */
  readonly controlId = input.required<string>();
  /** Shows the required mark. */
  readonly required = input(false);
}
