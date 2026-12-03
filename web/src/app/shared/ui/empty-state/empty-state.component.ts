import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Message for a list with nothing to show or a failed load, with room for an action such as "Limpiar filtros". */
@Component({
  selector: 'app-empty-state',
  template: `
    <h2 class="font-display text-subtitle text-ink">{{ title() }}</h2>
    @if (description()) {
      <p class="max-w-prose text-body text-muted">{{ description() }}</p>
    }
    <div class="mt-2 flex flex-wrap justify-center gap-3">
      <ng-content />
    </div>
  `,
  host: { class: 'flex flex-col items-center gap-2 px-4 py-12 text-center' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  /** What happened, in a few words. */
  readonly title = input.required<string>();
  /** What the user can do about it. */
  readonly description = input<string>();
}
