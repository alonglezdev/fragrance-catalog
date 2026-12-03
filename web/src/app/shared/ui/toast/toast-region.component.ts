import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Toast, ToastTone } from './toast';

const toneClasses: Readonly<Record<ToastTone, string>> = {
  success: 'border-success',
  error: 'border-danger',
  info: 'border-accent',
};

/** Stack of toasts at the bottom of the screen, announced to screen readers as they appear. */
@Component({
  selector: 'app-toast-region',
  templateUrl: './toast-region.component.html',
  host: {
    class:
      'pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 pb-6',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastRegionComponent {
  /** Toasts on screen, oldest first. */
  readonly toasts = input.required<readonly Toast[]>();
  /** Emits the id of a toast the user closed. */
  readonly dismissed = output<number>();
  /** Emits the id of a toast whose action the user chose. */
  readonly actionSelected = output<number>();

  protected toastClasses(toast: Toast): string {
    return `pointer-events-auto flex w-full max-w-md items-center gap-3 theme-inverse rounded-card border-l-4 px-4 py-3 shadow-overlay ${toneClasses[toast.tone]}`;
  }

  protected roleOf(toast: Toast): 'alert' | 'status' {
    return toast.tone === 'error' ? 'alert' : 'status';
  }
}
