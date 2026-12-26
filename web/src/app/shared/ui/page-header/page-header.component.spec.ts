import { provideRouter } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { PageHeaderComponent } from './page-header.component';

describe('PageHeaderComponent', () => {
  it('shows the title and the purpose line, without a way out on a section', async () => {
    await render(PageHeaderComponent, {
      inputs: { title: 'Productos', description: 'Lo que ven tus clientas.' },
    });

    expect(screen.getByRole('heading', { level: 1, name: 'Productos' })).toBeTruthy();
    expect(screen.getByText('Lo que ven tus clientas.')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('goes back to an address with the arrow when it has one', async () => {
    await render(PageHeaderComponent, {
      inputs: {
        title: 'Actualización del 17 dic',
        exit: 'back',
        exitLabel: 'Regresar a actualizaciones',
        exitLink: '/admin/actualizaciones',
      },
      providers: [provideRouter([])],
    });

    const back = screen.getByRole('link', { name: 'Regresar a actualizaciones' });
    expect(back.getAttribute('href')).toBe('/admin/actualizaciones');
  });

  it('tells the page when the arrow is pressed', async () => {
    const left = vi.fn();
    await render(PageHeaderComponent, {
      inputs: { title: 'Ganancia general', exit: 'back', exitLabel: 'Regresar a precios' },
      on: { left },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Regresar a precios' }));

    expect(left).toHaveBeenCalledOnce();
  });

  it('closes a flow with the X', async () => {
    const left = vi.fn();
    await render(PageHeaderComponent, {
      inputs: { title: 'Nueva excepción', exit: 'close', exitLabel: 'Cerrar sin guardar' },
      on: { left },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sin guardar' }));

    expect(left).toHaveBeenCalledOnce();
  });

  it('shows the progress of a flow with steps', async () => {
    await render(PageHeaderComponent, {
      inputs: { title: 'Revisar cambios', step: 'Paso 1 de 2', progress: 50 },
    });

    expect(screen.getByText('Paso 1 de 2')).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Avance' }).getAttribute('aria-valuenow')).toBe(
      '50',
    );
  });
});
