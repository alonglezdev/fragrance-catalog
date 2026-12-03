import { render, screen, fireEvent } from '@testing-library/angular';
import { ToastRegionComponent } from './toast-region.component';

describe('ToastRegionComponent', () => {
  it('announces errors as alerts and other toasts as status', async () => {
    await render(ToastRegionComponent, {
      inputs: {
        toasts: [
          { id: 1, message: 'Cambios guardados.', tone: 'success', actionLabel: null },
          { id: 2, message: 'No se pudo guardar.', tone: 'error', actionLabel: null },
        ],
      },
    });

    expect(screen.getByRole('status').textContent).toContain('Cambios guardados.');
    expect(screen.getByRole('alert').textContent).toContain('No se pudo guardar.');
  });

  it('emits the action and the dismissal of a toast', async () => {
    const actionSelected = vi.fn();
    const dismissed = vi.fn();
    await render(ToastRegionComponent, {
      inputs: {
        toasts: [{ id: 7, message: 'Perfume oculto.', tone: 'success', actionLabel: 'Deshacer' }],
      },
      on: { actionSelected, dismissed },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));

    expect(actionSelected).toHaveBeenCalledWith(7);
    expect(dismissed).toHaveBeenCalledWith(7);
  });
});
