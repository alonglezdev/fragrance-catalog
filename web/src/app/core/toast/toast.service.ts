import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Toast, ToastTone } from '../../shared/ui/toast/toast';

/** Something the user can do from a toast, such as undoing what just happened. */
export interface ToastAction {
  /** Text of the button. */
  readonly label: string;
  /** What happens when the user chooses it. */
  readonly run: () => void;
}

/** What to show in a toast. */
export interface ToastRequest {
  /** Text of the notice. */
  readonly message: string;
  /** Meaning of the notice. */
  readonly tone?: ToastTone;
  /** Optional action, such as "Deshacer". */
  readonly action?: ToastAction;
}

const plainToastDurationMs = 4000;
const actionToastDurationMs = 8000;

/** Shows short notices after an action: a save that worked, an error, or something that can be undone. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly visibleToasts = signal<readonly Toast[]>([]);
  private readonly actionsById = new Map<number, () => void>();
  private readonly timersById = new Map<number, ReturnType<typeof setTimeout>>();
  private lastToastId = 0;

  /** Toasts on screen, oldest first. */
  readonly toasts = this.visibleToasts.asReadonly();

  /** Shows a toast and hides it after a few seconds; longer when it offers an action. Returns its id. */
  show(request: ToastRequest): number {
    const id = ++this.lastToastId;
    const toast: Toast = {
      id,
      message: request.message,
      tone: request.tone ?? 'info',
      actionLabel: request.action?.label ?? null,
    };
    if (request.action) {
      this.actionsById.set(id, request.action.run);
    }
    this.visibleToasts.update((toasts) => [...toasts, toast]);
    this.scheduleDismissal(id, request.action ? actionToastDurationMs : plainToastDurationMs);
    return id;
  }

  /** Confirms that something was saved or done. */
  success(message: string, action?: ToastAction): number {
    return this.show({ message, tone: 'success', action });
  }

  /** Tells the user an action failed. */
  error(message: string): number {
    return this.show({ message, tone: 'error' });
  }

  /** Hides a toast. */
  dismiss(id: number): void {
    clearTimeout(this.timersById.get(id));
    this.timersById.delete(id);
    this.actionsById.delete(id);
    this.visibleToasts.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  /** Runs the action of a toast and hides it. */
  runAction(id: number): void {
    const action = this.actionsById.get(id);
    this.dismiss(id);
    action?.();
  }

  private scheduleDismissal(id: number, durationMs: number): void {
    if (!this.isBrowser) {
      return;
    }
    this.timersById.set(
      id,
      setTimeout(() => this.dismiss(id), durationMs),
    );
  }
}
