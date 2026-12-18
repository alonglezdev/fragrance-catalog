import { render, screen } from '@testing-library/angular';
import { FilterChipDirective } from './filter-chip.directive';

describe('FilterChipDirective', () => {
  it('marks the chosen chip as pressed and in ink, never in the brand color', async () => {
    await render(
      `<button appFilterChip [isChosen]="true">Activas</button>
       <button appFilterChip>Todas</button>`,
      { imports: [FilterChipDirective] },
    );

    const chosen = screen.getByRole('button', { name: 'Activas' });
    const other = screen.getByRole('button', { name: 'Todas' });
    expect(chosen.getAttribute('aria-pressed')).toBe('true');
    expect(other.getAttribute('aria-pressed')).toBe('false');
    expect(chosen.className).toContain('border-ink');
    expect(chosen.className).not.toContain('bg-primary');
  });
});
