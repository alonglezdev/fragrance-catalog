import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Size of a spinner, matched to the text around it. */
export type SpinnerSize = 'sm' | 'md' | 'lg';

const sizeClasses: Readonly<Record<SpinnerSize, string>> = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-10',
};

/** Spinning ring that tells the user something is loading. */
@Component({
  selector: 'app-spinner',
  template: `
    <svg [class]="svgClasses()" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.25" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
      />
    </svg>
    @if (!decorative()) {
      <span class="sr-only">{{ label() }}</span>
    }
  `,
  host: {
    class: 'inline-flex items-center justify-center',
    '[attr.role]': 'decorative() ? null : "status"',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerComponent {
  /** Visual size of the ring. */
  readonly size = input<SpinnerSize>('md');
  /** Text read by screen readers while it spins. */
  readonly label = input('Cargando');
  /** True when something else already announces the loading state, such as a busy button. */
  readonly decorative = input(false);

  protected readonly svgClasses = computed(() => `animate-spin ${sizeClasses[this.size()]}`);
}
