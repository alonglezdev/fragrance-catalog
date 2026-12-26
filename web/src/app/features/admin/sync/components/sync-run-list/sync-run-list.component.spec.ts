import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import { SyncRun } from '../../../../../core/api/api-models';
import { syncRun } from '../../../../../../testing/sync';
import { provideAppLocale } from '../../../../../core/config/locale';
import { SyncRunListComponent } from './sync-run-list.component';

const renderRuns = (runs: readonly SyncRun[]) =>
  render(SyncRunListComponent, {
    inputs: { runs },
    providers: [provideRouter([]), provideAppLocale()],
  });

describe('SyncRunListComponent', () => {
  it('marks only the updates that did not finish, with a gray chip for one cancelled on purpose', async () => {
    await renderRuns([
      syncRun({ id: 'a', status: 'Failed', failureReason: 'Interrupted', errorCount: 1 }),
      syncRun({ id: 'b', status: 'Failed', failureReason: 'Cancelled', errorCount: 1 }),
      syncRun({ id: 'c', status: 'Failed', failureReason: 'TooManyFailedPages', errorCount: 40 }),
    ]);

    const toneOf = (label: string) =>
      screen.getByText(label, { exact: true }).closest('app-badge')?.className;
    expect(toneOf('Interrumpida')).toContain('bg-danger-soft');
    expect(toneOf('Cancelada')).toContain('bg-surface-sunken');
    expect(toneOf('Fallida')).toContain('bg-danger-soft');
  });

  it('says what a finished update changed instead of its status, leaving out the zeros', async () => {
    const { container } = await renderRuns([
      syncRun({ id: 'a', status: 'Running', finishedAt: null }),
      syncRun({ id: 'b' }),
      syncRun({ id: 'c', priceChangedCount: 12, errorCount: 3 }),
    ]);

    const [running, quiet, changed] = screen.getAllByRole('link');
    expect(within(running!).getByText('Sigue en curso')).toBeTruthy();
    expect(within(quiet!).getByText('Sin cambios')).toBeTruthy();
    expect(changed?.textContent).toMatch(/12 con otro costo\s+3 errores/);
    expect(changed?.textContent).not.toContain('nuevos');
    expect(container.querySelector('app-badge')).toBeNull();
  });
});
