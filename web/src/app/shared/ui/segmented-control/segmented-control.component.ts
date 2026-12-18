import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

/** One choice of a segmented control. */
export interface SegmentedOption {
  /** Value the control takes when it is chosen. */
  readonly value: string;
  /** Short text on the segment, such as "$" or "%". */
  readonly label: string;
  /** What the choice means, for screen readers, such as "pesos". */
  readonly accessibleLabel: string;
}

let nextGroupId = 0;

/**
 * Two or three short choices side by side, of which one is always chosen, such as pesos or percent next to an amount.
 * They are native radio buttons, so the arrow keys move between them.
 */
@Component({
  selector: 'app-segmented-control',
  templateUrl: './segmented-control.component.html',
  host: { class: 'inline-flex' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedControlComponent {
  /** Accessible name of the whole group. */
  readonly label = input.required<string>();
  /** The choices, in order. */
  readonly options = input.required<readonly SegmentedOption[]>();
  /** Value of the chosen option. */
  readonly value = model.required<string>();

  protected readonly groupName = `segmented-${nextGroupId++}`;

  protected choose(value: string): void {
    this.value.set(value);
  }
}
