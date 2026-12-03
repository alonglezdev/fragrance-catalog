import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { SpinnerComponent } from '../spinner/spinner.component';

/**
 * Visual weight of a button: one primary action per view, secondary for the other real actions, danger for destructive
 * ones. Ghost has no border, so it is only for icon buttons and tertiary actions that must not compete with the rest.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/** Size of a button; large is meant for the main action on a phone. */
export type ButtonSize = 'sm' | 'md' | 'lg';

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors select-none ' +
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-55 disabled:cursor-not-allowed disabled:opacity-55';

const variantClasses: Readonly<Record<ButtonVariant, string>> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong',
  secondary: 'border border-muted bg-surface-raised text-ink hover:bg-surface-sunken',
  ghost: 'text-ink hover:bg-surface-sunken',
  danger: 'bg-danger text-surface-raised hover:opacity-90',
};

const sizeClasses: Readonly<Record<ButtonSize, string>> = {
  sm: 'min-h-9 px-3 text-small',
  md: 'min-h-11 px-4 text-body',
  lg: 'min-h-13 px-6 text-body',
};

/**
 * Button of the design system, applied to a native button or link (`<button appButton>`, `<a appButton>`) so keyboard,
 * form and router behavior stay native. While loading it shows a spinner and refuses clicks.
 */
@Component({
  selector: 'button[appButton], a[appButton]',
  imports: [SpinnerComponent],
  template: `
    @if (loading()) {
      <app-spinner size="sm" [decorative]="true" />
    }
    <ng-content />
  `,
  host: {
    '[class]': 'classes()',
    '[attr.disabled]': 'nativeDisabledAttribute()',
    '[attr.aria-disabled]': 'ariaDisabledAttribute()',
    '[attr.aria-busy]': 'ariaBusyAttribute()',
    '[attr.tabindex]': 'tabIndexAttribute()',
    '(click)': 'blockWhenUnavailable($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  /** Visual weight of the button. */
  readonly variant = input<ButtonVariant>('primary');
  /** Height and padding of the button. */
  readonly size = input<ButtonSize>('md');
  /** Shows a spinner and blocks clicks while an action is in progress. */
  readonly loading = input(false);
  /** Blocks the button; on a link it also takes it out of the tab order. */
  readonly disabled = input(false);
  /** Stretches the button to the width of its container, handy on phones. */
  readonly fullWidth = input(false);

  protected readonly isLink =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'A';
  protected readonly isUnavailable = computed(() => this.disabled() || this.loading());
  protected readonly isUnavailableLink = computed(() => this.isLink && this.isUnavailable());
  protected readonly nativeDisabledAttribute = computed(() =>
    this.isUnavailable() && !this.isLink ? '' : null,
  );
  protected readonly ariaDisabledAttribute = computed(() =>
    this.isUnavailableLink() ? 'true' : null,
  );
  protected readonly ariaBusyAttribute = computed(() => (this.loading() ? 'true' : null));
  protected readonly tabIndexAttribute = computed(() => (this.isUnavailableLink() ? '-1' : null));
  protected readonly classes = computed(
    () =>
      `${baseClasses} ${variantClasses[this.variant()]} ${sizeClasses[this.size()]} ${this.fullWidth() ? 'w-full' : ''}`,
  );

  protected blockWhenUnavailable(event: Event): void {
    if (!this.isUnavailableLink()) {
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
