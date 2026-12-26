import { fireEvent, render, screen } from '@testing-library/angular';
import { MenuComponent } from './menu.component';

const rowHeight = 44;

const openMenuAt = async (top: number) => {
  await render(MenuComponent, {
    inputs: { label: 'Acciones de Hawas', items: [{ id: 'delete', label: 'Eliminar' }] },
  });
  const trigger = screen.getByRole('button', { name: 'Acciones de Hawas' });
  vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, top, 44, rowHeight));
  fireEvent.click(trigger);
  return screen.findByRole('menu');
};

describe('MenuComponent', () => {
  it('opens below the button in the upper half of the screen', async () => {
    const menu = await openMenuAt(rowHeight);

    expect(menu.className).toContain('top-full');
  });

  it('opens above the button near the bottom, so the bar of the phone does not cover its actions', async () => {
    const menu = await openMenuAt(window.innerHeight - rowHeight);

    expect(menu.className).toContain('bottom-full');
  });
});
