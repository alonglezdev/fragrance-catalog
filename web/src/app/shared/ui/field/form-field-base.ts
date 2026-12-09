import { computed, Directive, input, output } from '@angular/core';
import { ValidationError } from '@angular/forms/signals';

let lastFieldNumber = 0;

const fallbackValidationMessage = 'Revisa este campo.';

/** Classes every text-like control shares, so all fields look and behave alike. */
export const controlClasses =
  'w-full rounded-control border border-border-strong bg-surface-raised px-3 py-2.5 text-body text-ink ' +
  'placeholder:text-muted disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-muted ' +
  'aria-invalid:border-danger';

/**
 * Label, help text and error message shared by every field of the design system. It accepts the inputs Signal Forms
 * binds through `[formField]`, and an `error` text for problems the API reports.
 */
@Directive()
export abstract class FormFieldBase {
  /** Visible label of the field, also its accessible name. */
  readonly label = input.required<string>();
  /** Keeps the label for assistive technology only, for fields inside a sentence that already names them. */
  readonly isLabelHidden = input(false);
  /** Help text under the field, such as the allowed range. */
  readonly hint = input<string>();
  /** Error message to show, usually one the API reported; it wins over validation errors. */
  readonly error = input<string | null>();
  /** Id of an error message shown elsewhere because it is about several fields, such as both ends of a range. */
  readonly sharedErrorId = input<string | null>(null);
  /** Validation errors bound by Signal Forms; the first one shows once the field is touched. */
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  /** Blocks the field. */
  readonly disabled = input(false);
  /** Shows the value without letting it change. */
  readonly readonly = input(false);
  /** Whether the value broke a validation rule; bound by Signal Forms. */
  readonly invalid = input(false);
  /** Whether the user already left the field; bound by Signal Forms. */
  readonly touched = input(false);
  /** Marks the field as required for the user and for assistive technology. */
  readonly required = input(false);
  /** Name of the native control. */
  readonly name = input('');
  /** Emits when the user leaves the field, so Signal Forms marks it as touched. */
  readonly touch = output();

  /** Unique id of the native control, used by the label. */
  protected readonly controlId = `field-${++lastFieldNumber}`;
  protected readonly hintId = `${this.controlId}-hint`;
  protected readonly errorId = `${this.controlId}-error`;

  protected readonly displayedError = computed(() => {
    const reportedError = this.error();
    if (reportedError) {
      return reportedError;
    }
    const [firstError] = this.errors();
    if (!this.touched() || !firstError) {
      return null;
    }
    return firstError.message ?? fallbackValidationMessage;
  });

  protected readonly isInvalid = computed(
    () => this.displayedError() !== null || this.sharedErrorId() !== null,
  );

  protected readonly describedBy = computed(() => {
    const ids = [
      this.hint() ? this.hintId : null,
      this.displayedError() !== null ? this.errorId : null,
      this.sharedErrorId(),
    ].filter(Boolean);
    return ids.length > 0 ? ids.join(' ') : null;
  });

  protected readonly ariaInvalid = computed(() => (this.isInvalid() ? 'true' : null));
}
