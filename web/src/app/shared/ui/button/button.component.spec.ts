import { render, screen, fireEvent } from '@testing-library/angular';
import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  it('is a native button with its text as accessible name', async () => {
    const clicked = vi.fn();
    await render(`<button appButton type="button" (click)="clicked()">Guardar</button>`, {
      imports: [ButtonComponent],
      componentProperties: { clicked },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(clicked).toHaveBeenCalledOnce();
  });

  it('is disabled and busy while loading', async () => {
    await render(`<button appButton type="button" [loading]="true">Guardar</button>`, {
      imports: [ButtonComponent],
    });

    const button = screen.getByRole('button', { name: /Guardar/ });
    expect(button).toHaveProperty('disabled', true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('can be disabled', async () => {
    await render(`<button appButton type="button" [disabled]="true">Guardar</button>`, {
      imports: [ButtonComponent],
    });

    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveProperty('disabled', true);
  });

  it('works as a link', async () => {
    await render(`<a appButton href="/perfumes" variant="secondary">Ver perfumes</a>`, {
      imports: [ButtonComponent],
    });

    expect(screen.getByRole('link', { name: 'Ver perfumes' }).getAttribute('href')).toBe(
      '/perfumes',
    );
  });

  it('takes a disabled link out of the tab order and blocks it', async () => {
    await render(`<a appButton href="/perfumes" [disabled]="true">Ver perfumes</a>`, {
      imports: [ButtonComponent],
    });
    const link = screen.getByRole('link', { name: 'Ver perfumes' });

    const wasNotCancelled = fireEvent.click(link);

    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(wasNotCancelled).toBe(false);
  });
});
