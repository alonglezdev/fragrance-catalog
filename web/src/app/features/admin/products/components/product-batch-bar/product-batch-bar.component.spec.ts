import { fireEvent, render, screen } from '@testing-library/angular';
import { ProductBatchBarComponent } from './product-batch-bar.component';

describe('ProductBatchBarComponent', () => {
  const renderBar = (count: number, isBusy = false) =>
    render(ProductBatchBarComponent, { inputs: { count, isBusy } });

  it('explains how to choose while nothing is chosen, with no actions yet', async () => {
    await renderBar(0);

    expect(screen.getByText('Toca los perfumes que quieras cambiar.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Ocultar' })).toBeNull();
  });

  it('says how many are chosen and asks for an action on all of them', async () => {
    const { fixture } = await renderBar(12);
    const actionChosen = vi.fn();
    fixture.componentInstance.actionChosen.subscribe(actionChosen);

    expect(screen.getByText('12 seleccionados')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Destacar' }));

    expect(actionChosen).toHaveBeenCalledWith('Feature');
  });

  it('offers the same actions in a menu that fits a phone', async () => {
    const { fixture } = await renderBar(1);
    const actionChosen = vi.fn();
    fixture.componentInstance.actionChosen.subscribe(actionChosen);

    fireEvent.click(screen.getByRole('button', { name: 'Acciones para 1 seleccionado' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Quitar de destacados' }));

    expect(actionChosen).toHaveBeenCalledWith('Unfeature');
  });

  it('waits while a batch is on its way', async () => {
    const { fixture } = await renderBar(3, true);
    const actionChosen = vi.fn();
    fixture.componentInstance.actionChosen.subscribe(actionChosen);

    expect((screen.getByRole('button', { name: 'Ocultar' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it('lets the administrator stop choosing', async () => {
    const { fixture } = await renderBar(3);
    const cancelled = vi.fn();
    fixture.componentInstance.cancelled.subscribe(cancelled);

    fireEvent.click(screen.getByRole('button', { name: /Terminar/ }));

    expect(cancelled).toHaveBeenCalled();
  });
});
