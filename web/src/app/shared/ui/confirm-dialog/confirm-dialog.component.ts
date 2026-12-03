import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { DialogComponent } from '../dialog/dialog.component';

/** Whether confirming is an ordinary action or one that removes or changes something important. */
export type ConfirmTone = 'primary' | 'danger';

/** Asks the user to confirm an action, such as saving new prices, before it happens. */
@Component({
  selector: 'app-confirm-dialog',
  imports: [DialogComponent, ButtonComponent],
  template: `
    <app-dialog [(open)]="open" [title]="title()" [description]="message()">
      <ng-content />
      <div appDialogActions class="contents">
        <button
          appButton
          type="button"
          variant="secondary"
          [disabled]="loading()"
          (click)="cancel()"
        >
          {{ cancelLabel() }}
        </button>
        <button
          appButton
          type="button"
          [variant]="tone()"
          [loading]="loading()"
          (click)="confirmed.emit()"
        >
          {{ confirmLabel() }}
        </button>
      </div>
    </app-dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  /** Whether the dialog is open. */
  readonly open = model(false);
  /** Question the dialog asks. */
  readonly title = input.required<string>();
  /** What will happen if the user confirms. */
  readonly message = input<string>();
  /** Text of the confirm button, naming the action. */
  readonly confirmLabel = input('Confirmar');
  /** Text of the cancel button. */
  readonly cancelLabel = input('Cancelar');
  /** Weight of the confirm button. */
  readonly tone = input<ConfirmTone>('primary');
  /** Shows the action in progress and blocks both buttons. */
  readonly loading = input(false);
  /** Emits when the user confirms; the dialog stays open until the caller closes it. */
  readonly confirmed = output();

  protected cancel(): void {
    this.open.set(false);
  }
}
