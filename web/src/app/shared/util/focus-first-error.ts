const errorSelector = '[aria-invalid="true"], [role="alert"]';
const controlSelector = 'input, select, textarea, button';

const isVisible = (element: HTMLElement): boolean => element.getClientRects().length > 0;

const focusTargetOf = (error: HTMLElement): HTMLElement => {
  if (error.matches(controlSelector)) {
    return error;
  }
  const control = [...error.querySelectorAll<HTMLElement>(controlSelector)].find(isVisible);
  if (control) {
    return control;
  }
  error.tabIndex = -1;
  return error;
};

/**
 * Brings the first problem of a form into view and moves the focus to it, so pressing the button at the end of a long
 * form never looks like it did nothing. The first problem is the first field marked as invalid or the first message
 * that is announced, whichever comes first on screen. Call it once the errors are rendered.
 */
export function focusFirstError(form: HTMLElement): void {
  const error = [...form.querySelectorAll<HTMLElement>(errorSelector)].find(isVisible);
  if (!error) {
    return;
  }
  const target = focusTargetOf(error);
  target.scrollIntoView({ block: 'center' });
  target.focus({ preventScroll: true });
}
