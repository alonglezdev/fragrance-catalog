import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Label of a field, with a visual mark when it is required. */
@Component({
  selector: 'app-field-label',
  template: `
    <label [for]="controlId()" [class]="classes()">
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
  /** Keeps the label for assistive technology only, when the words around the field already say what it is. */
  readonly isHidden = input(false);

  protected readonly classes = computed(() =>
    this.isHidden() ? 'sr-only' : 'text-small font-medium text-ink',
  );
}
