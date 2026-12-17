import { computed, Directive, input } from '@angular/core';

const baseClasses =
  'inline-flex min-h-11 items-center rounded-pill border px-4 text-small font-medium transition-colors';
const chosenClasses = 'border-ink bg-surface-sunken text-ink font-semibold';
const otherClasses =
  'border-border bg-surface-raised text-muted hover:bg-surface-sunken hover:text-ink';

/**
 * A chip that filters a list, on a native button. The chosen one is marked in ink, not in the brand color, so the main
 * action of the screen stays the only button in it.
 */
@Directive({
  selector: 'button[appFilterChip]',
  host: {
    type: 'button',
    '[class]': 'classes()',
    '[attr.aria-pressed]': 'isChosen()',
  },
})
export class FilterChipDirective {
  /** Whether this filter is the one in use. */
  readonly isChosen = input(false);

  protected readonly classes = computed(
    () => `${baseClasses} ${this.isChosen() ? chosenClasses : otherClasses}`,
  );
}
