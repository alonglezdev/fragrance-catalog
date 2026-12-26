import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Title of a group inside a screen of the panel: the title, an optional count and a short note beside it, and room at the
 * end of the line for the action of the group. The group needs no box: the space above the title separates it.
 */
@Component({
  selector: 'app-section-header',
  template: `
    <div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
      <h2 class="font-display text-subtitle text-balance" [id]="headingId()">
        {{ title() }}
        @if (count() !== null) {
          <span class="text-muted tabular-nums">({{ count() }})</span>
        }
      </h2>
      @if (note(); as text) {
        <p class="text-small text-muted">{{ text }}</p>
      }
    </div>
    <div class="flex shrink-0 items-center empty:hidden"><ng-content /></div>
  `,
  host: { class: 'flex min-h-11 items-center justify-between gap-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionHeaderComponent {
  /** Title of the group. */
  readonly title = input.required<string>();
  /** Id of the title, which names the section that holds the group. */
  readonly headingId = input.required<string>();
  /** How many things the group has, or null to say nothing. */
  readonly count = input<number | null>(null);
  /** A few words that narrow what the group holds, such as "menos de $100". */
  readonly note = input<string | null>(null);
}
