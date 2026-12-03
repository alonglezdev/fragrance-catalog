/** Meaning of a toast: an action that worked, one that failed, or neutral information. */
export type ToastTone = 'success' | 'error' | 'info';

/** A short notice at the bottom of the screen, optionally with one action such as "Deshacer". */
export interface Toast {
  /** Identifies the toast while it is on screen. */
  readonly id: number;
  /** Text of the notice. */
  readonly message: string;
  /** Meaning of the notice, which picks its colors and how it is announced. */
  readonly tone: ToastTone;
  /** Text of the action button, when the toast offers one. */
  readonly actionLabel: string | null;
}
