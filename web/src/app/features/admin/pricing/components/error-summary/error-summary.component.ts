import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ErrorMessage } from '../../../../../core/errors/error-messages';

/** Errors of a whole form, shown above it and announced as soon as they appear. */
@Component({
  selector: 'app-error-summary',
  template: `
    @if (hasErrors()) {
      <ul
        role="alert"
        class="flex flex-col gap-1 rounded-control bg-danger-soft px-3 py-2 text-small font-medium text-danger"
      >
        @for (error of errors(); track $index) {
          <li>{{ error.message }}</li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorSummaryComponent {
  /** Errors to show; nothing is shown when empty. */
  readonly errors = input.required<readonly ErrorMessage[]>();

  protected readonly hasErrors = computed(() => this.errors().length > 0);
}
