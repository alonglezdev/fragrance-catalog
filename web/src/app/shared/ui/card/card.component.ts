import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Inner spacing of a card; none lets a photo touch the edges. */
export type CardPadding = 'none' | 'compact' | 'normal';

const paddingClasses: Readonly<Record<CardPadding, string>> = {
  none: '',
  compact: 'p-3',
  normal: 'p-4 md:p-6',
};

/** Raised surface that groups related content. */
@Component({
  selector: 'app-card',
  template: '<ng-content />',
  host: { '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  /** Inner spacing of the card. */
  readonly padding = input<CardPadding>('normal');

  protected readonly classes = computed(
    () =>
      `block overflow-hidden rounded-card bg-surface-raised text-ink shadow-card ${paddingClasses[this.padding()]}`,
  );
}
