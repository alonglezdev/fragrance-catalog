import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  model,
  viewChild,
} from '@angular/core';

/** Where a dialog sits: in the middle of the screen, or as a sheet that rises from the bottom, within reach of the thumb. */
export type DialogPlacement = 'center' | 'bottom';

let lastDialogNumber = 0;

const dialogBaseClasses = 'bg-surface-raised p-0 text-ink shadow-overlay backdrop:bg-backdrop';

const placementClasses: Readonly<Record<DialogPlacement, string>> = {
  center: 'm-auto w-11/12 max-w-lg rounded-card',
  bottom: 'mx-auto mt-auto mb-0 w-full max-w-2xl scroll-pb-20 rounded-t-card',
};

const placementActionsClasses: Readonly<Record<DialogPlacement, string>> = {
  center: 'flex flex-col-reverse gap-3 sm:flex-row sm:justify-end',
  bottom:
    'sticky bottom-0 -mx-5 -mb-5 flex flex-wrap gap-3 border-t border-border bg-surface-raised px-5 py-3 md:-mx-6 md:-mb-6 md:px-6',
};

/**
 * Modal window on the native dialog element: the rest of the page becomes inert while it is open, Escape and the close
 * button close it, and focus goes back to where it was. Open and close it through `open`.
 */
@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  host: { '(keydown.escape)': 'closeOnEscape($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogComponent {
  /** Whether the dialog is open; it turns false when the user closes it. */
  readonly open = model(false);
  /** Heading of the dialog, also its accessible name. */
  readonly title = input.required<string>();
  /** Text under the heading. */
  readonly description = input<string>();
  /** Where the dialog sits on the screen; as a sheet, its actions stay in view while the content scrolls. */
  readonly placement = input<DialogPlacement>('center');

  protected readonly dialogClasses = computed(
    () => `${dialogBaseClasses} ${placementClasses[this.placement()]}`,
  );
  protected readonly actionsClasses = computed(() => placementActionsClasses[this.placement()]);

  protected readonly titleId = `dialog-${++lastDialogNumber}-title`;
  protected readonly descriptionId = `dialog-${lastDialogNumber}-description`;

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private focusBeforeOpening: HTMLElement | null = null;

  constructor() {
    afterRenderEffect(() => this.syncNativeDialog(this.open()));
  }

  /** Closes the dialog as if the user had pressed the close button. */
  close(): void {
    this.open.set(false);
  }

  protected closeOnEscape(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected closeFromNativeDialog(): void {
    if (this.open()) {
      this.open.set(false);
    }
  }

  protected descriptionIdIfAny(): string | null {
    return this.description() ? this.descriptionId : null;
  }

  private syncNativeDialog(isOpen: boolean): void {
    const dialog = this.dialog().nativeElement;
    if (isOpen && !dialog.open) {
      this.showModal(dialog);
      return;
    }
    if (!isOpen && dialog.open) {
      this.hide(dialog);
    }
  }

  private showModal(dialog: HTMLDialogElement): void {
    this.focusBeforeOpening =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      return;
    }
    dialog.setAttribute('open', '');
  }

  private hide(dialog: HTMLDialogElement): void {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    this.focusBeforeOpening?.focus();
    this.focusBeforeOpening = null;
  }
}
