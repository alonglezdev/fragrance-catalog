import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Help text and error message under a field, with the ids its control points to through aria-describedby. Without
 * either it hides, so it adds no gap under the field.
 */
@Component({
  selector: 'app-field-messages',
  template: `
    @if (hint()) {
      <p [id]="hintId()" class="text-small text-muted">{{ hint() }}</p>
    }
    @if (error()) {
      <p [id]="errorId()" class="text-small font-medium text-danger">{{ error() }}</p>
    }
  `,
  host: { class: 'flex flex-col gap-1 empty:hidden' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldMessagesComponent {
  /** Help text, or nothing. */
  readonly hint = input<string>();
  /** Id the control uses to point to the help text. */
  readonly hintId = input.required<string>();
  /** Error message, or nothing. */
  readonly error = input<string | null>(null);
  /** Id the control uses to point to the error. */
  readonly errorId = input.required<string>();
}
