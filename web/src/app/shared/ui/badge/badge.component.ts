import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Meaning of a badge: neutral information, a good or bad state, a warning, or a perfume on sale. */
export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'sale';

const toneClasses: Readonly<Record<BadgeTone, string>> = {
  neutral: 'bg-surface-sunken text-ink',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  sale: 'bg-sale-soft text-sale',
};

/** How much room a badge takes: regular next to text, compact over a photo, where it must cover as little as possible. */
export type BadgeSize = 'regular' | 'compact';

const sizeClasses: Readonly<Record<BadgeSize, string>> = {
  regular: 'px-2.5 py-0.5',
  compact: 'px-2 py-px',
};

/** Short label for a state, such as "Oferta" or "Oculto". */
@Component({
  selector: 'app-badge',
  template: '<ng-content />',
  host: { '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  /** Meaning of the badge, which picks its colors. */
  readonly tone = input<BadgeTone>('neutral');
  /** Room the badge takes; compact for a badge laid over a photo. */
  readonly size = input<BadgeSize>('regular');

  protected readonly classes = computed(
    () =>
      `inline-flex items-center rounded-pill text-caption font-semibold whitespace-nowrap ${sizeClasses[this.size()]} ${toneClasses[this.tone()]}`,
  );
}
