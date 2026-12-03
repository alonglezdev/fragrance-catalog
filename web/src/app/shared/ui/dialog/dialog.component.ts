import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  viewChild,
} from '@angular/core';

let lastDialogNumber = 0;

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
