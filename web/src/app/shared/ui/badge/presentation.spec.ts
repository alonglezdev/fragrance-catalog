import { render, screen } from '@testing-library/angular';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { SpinnerComponent } from '../spinner/spinner.component';
import { BadgeComponent } from './badge.component';

describe('presentation components', () => {
  it('shows the text of a badge', async () => {
    await render(`<app-badge tone="sale">En oferta</app-badge>`, { imports: [BadgeComponent] });

    expect(screen.getByText('En oferta')).toBeTruthy();
  });

  it('shows the title, description and action of an empty state', async () => {
    await render(
      `<app-empty-state title="No encontramos perfumes" description="Quita algún filtro."><button type="button">Limpiar filtros</button></app-empty-state>`,
      { imports: [EmptyStateComponent] },
    );

    expect(screen.getByRole('heading', { name: 'No encontramos perfumes' })).toBeTruthy();
    expect(screen.getByText('Quita algún filtro.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeTruthy();
  });

  it('announces a spinner unless it is decorative', async () => {
    await render(`<app-spinner label="Cargando perfumes" /><app-spinner [decorative]="true" />`, {
      imports: [SpinnerComponent],
    });

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByRole('status').textContent).toContain('Cargando perfumes');
  });

  it('hides skeletons from assistive technology', async () => {
    const { container } = await render(`<app-skeleton class="h-4 w-1/2" />`, {
      imports: [SkeletonComponent],
    });

    expect(container.querySelector('app-skeleton')?.getAttribute('aria-hidden')).toBe('true');
  });
});
