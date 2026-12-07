import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Whether the header leaves to the previous step with an arrow, or closes the flow with an X. */
export type StepHeaderExit = 'back' | 'close';

/** Heading of a pricing screen: a way out, the title, a line under it and, in the exception flow, the progress. */
@Component({
  selector: 'app-step-header',
  templateUrl: './step-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepHeaderComponent {
  /** Title of the screen. */
  readonly title = input.required<string>();
  /** Line under the title. */
  readonly subtitle = input<string>();
  /** How the screen is left. */
  readonly exit = input<StepHeaderExit>('back');
  /** Accessible name of the way out. */
  readonly exitLabel = input.required<string>();
  /** Percent of the flow done, or null to show no bar. */
  readonly progress = input<number | null>(null);
  /** The administrator leaves the screen. */
  readonly left = output();

  protected readonly hasProgress = computed(() => this.progress() !== null);
  protected readonly isBack = computed(() => this.exit() === 'back');
}
