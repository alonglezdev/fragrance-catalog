import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

/** How a screen is left from its header: none for a section, an arrow to the previous screen, or an X that closes a flow. */
export type PageHeaderExit = 'none' | 'back' | 'close';

/**
 * Heading of every screen of the panel: an optional way out, the title, an optional line under it, room on the
 * right for a count or the main action, and, in a flow with steps, its progress. The title sits in the same place on
 * every screen.
 */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink],
  templateUrl: './page-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  /** Title of the screen. */
  readonly title = input.required<string>();
  /** Which step of a flow the screen is, such as "Paso 1 de 2". */
  readonly step = input<string>();
  /** One line under the title, only when it says something the screen does not already show. */
  readonly description = input<string>();
  /** How the screen is left. */
  readonly exit = input<PageHeaderExit>('none');
  /** Accessible name of the way out, such as "Regresar a precios". */
  readonly exitLabel = input('');
  /** Address the back arrow goes to; without it the arrow only tells the page through {@link left}. */
  readonly exitLink = input<string | null>(null);
  /** Percent of the flow done, or null to show no bar. */
  readonly progress = input<number | null>(null);
  /** The administrator leaves the screen with the arrow or the X. */
  readonly left = output();

  protected readonly hasProgress = computed(() => this.progress() !== null);
  protected readonly isBack = computed(() => this.exit() === 'back');
  protected readonly isClose = computed(() => this.exit() === 'close');
}
