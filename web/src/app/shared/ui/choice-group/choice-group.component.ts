import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

/** One answer of a choice group, with an optional line that explains it. */
export interface ChoiceOption {
  /** Value the group takes when this answer is chosen. */
  readonly value: string;
  /** Short name of the answer. */
  readonly label: string;
  /** Line under the name that explains the answer. */
  readonly description?: string;
}

/** How many answers fit side by side; one per row by default. */
export type ChoiceColumns = 1 | 2;

let lastGroupNumber = 0;

const optionBaseClasses =
  'flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-card border-2 bg-surface-raised p-4 ' +
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus';

/**
 * A question with a few answers shown as cards, one of which is chosen. It is a native radio group, so arrow keys move
 * between the answers; the chosen card has the primary border and a filled mark, so the choice does not rely on color.
 */
@Component({
  selector: 'app-choice-group',
  templateUrl: './choice-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChoiceGroupComponent {
  /** The question, read as the name of the group. */
  readonly legend = input.required<string>();
  /** The answers, in the order they are shown. */
  readonly options = input.required<readonly ChoiceOption[]>();
  /** Value of the chosen answer. */
  readonly value = model('');
  /** How many answers fit side by side. */
  readonly columns = input<ChoiceColumns>(1);

  protected readonly groupName = `choice-group-${++lastGroupNumber}`;
  protected readonly gridClasses = computed(() =>
    this.columns() === 2 ? 'grid grid-cols-2 gap-3' : 'grid gap-3',
  );

  protected isChosen(option: ChoiceOption): boolean {
    return option.value === this.value();
  }

  protected optionClasses(option: ChoiceOption): string {
    return `${optionBaseClasses} ${this.isChosen(option) ? 'border-primary' : 'border-border'}`;
  }

  protected markClasses(option: ChoiceOption): string {
    const base = 'flex size-5 shrink-0 items-center justify-center rounded-pill border-2';
    return this.isChosen(option) ? `${base} border-primary` : `${base} border-border-strong`;
  }

  protected choose(option: ChoiceOption): void {
    this.value.set(option.value);
  }
}
