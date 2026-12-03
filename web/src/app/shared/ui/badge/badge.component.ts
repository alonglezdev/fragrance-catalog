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

/** Short label for a state, such as "En oferta" or "Oculto". */
@Component({
  selector: 'app-badge',
  template: '<ng-content />',
  host: { '[class]': 'classes()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  /** Meaning of the badge, which picks its colors. */
  readonly tone = input<BadgeTone>('neutral');

  protected readonly classes = computed(
    () =>
      `inline-flex items-center rounded-pill px-2.5 py-0.5 text-caption font-semibold whitespace-nowrap ${toneClasses[this.tone()]}`,
  );
}
