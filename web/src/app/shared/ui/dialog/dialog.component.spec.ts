import { signal } from '@angular/core';
import { render, screen, fireEvent } from '@testing-library/angular';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { DialogComponent } from './dialog.component';

describe('DialogComponent', () => {
  const renderDialog = async (isOpen = true) => {
    const open = signal(isOpen);
    await render(
      `<button type="button" (click)="open.set(true)">Abrir</button>
       <app-dialog [(open)]="open" title="Detalle del sync" description="Errores por URL."><p>Contenido</p></app-dialog>`,
      { imports: [DialogComponent], componentProperties: { open } },
    );
    return open;
  };

  it('shows its title as the accessible name of the dialog', async () => {
    await renderDialog();

    expect(screen.getByRole('dialog', { name: 'Detalle del sync' })).toBeTruthy();
    expect(screen.getByText('Contenido')).toBeTruthy();
  });

  it('closes when the user presses Escape', async () => {
    const open = await renderDialog();

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(open()).toBe(false);
  });

  it('closes with the close button', async () => {
    const open = await renderDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));

    expect(open()).toBe(false);
  });

  it('stays hidden while closed', async () => {
    await renderDialog(false);

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('ConfirmDialogComponent', () => {
  it('emits when the user confirms and closes when the user cancels', async () => {
    const open = signal(true);
    const confirmed = vi.fn();
    await render(
      `<app-confirm-dialog [(open)]="open" title="¿Guardar los precios?" confirmLabel="Guardar precios" (confirmed)="confirmed()" />`,
      { imports: [ConfirmDialogComponent], componentProperties: { open, confirmed } },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Guardar precios' }));
    expect(confirmed).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(open()).toBe(false);
  });
});
