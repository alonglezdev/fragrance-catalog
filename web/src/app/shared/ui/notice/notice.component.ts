import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Weight of a notice: a quiet fact, or a warning that something needs attention. */
export type NoticeTone = 'quiet' | 'warning';

const toneClasses: Readonly<Record<NoticeTone, string>> = {
  quiet: 'text-muted',
  warning: 'rounded-card bg-warning-soft px-4 py-3 text-ink',
};

/** One line of state with an optional action after it, such as a warning that the catalog no longer updates by itself. */
@Component({
  selector: 'app-notice',
  template: '<ng-content />',
  host: { '[class]': 'classes()', role: 'status' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoticeComponent {
  /** Whether the notice is a quiet fact or a warning. */
  readonly tone = input<NoticeTone>('quiet');

  protected readonly classes = computed(
    () =>
      `flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-pretty ${toneClasses[this.tone()]}`,
  );
}
