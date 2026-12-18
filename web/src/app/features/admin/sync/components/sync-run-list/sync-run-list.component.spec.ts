import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { syncRun } from '../../../../../../testing/sync';
import { provideAppLocale } from '../../../../../core/config/locale';
import { SyncRunListComponent } from './sync-run-list.component';

describe('SyncRunListComponent', () => {
  it('names each update by how it ended, with a gray chip for one cancelled on purpose', async () => {
    await render(SyncRunListComponent, {
      inputs: {
        runs: [
          syncRun({ id: 'a', status: 'Running', finishedAt: null }),
          syncRun({ id: 'b' }),
          syncRun({ id: 'c', errorCount: 3 }),
          syncRun({ id: 'd', status: 'Failed', failureReason: 'Interrupted', errorCount: 1 }),
          syncRun({ id: 'e', status: 'Failed', failureReason: 'Cancelled', errorCount: 1 }),
          syncRun({
            id: 'f',
            status: 'Failed',
            failureReason: 'TooManyFailedPages',
            errorCount: 40,
          }),
        ],
      },
      providers: [provideRouter([]), provideAppLocale()],
    });

    const chips = [
      'En curso',
      'Finalizada',
      'Finalizada con errores',
      'Interrumpida',
      'Cancelada',
      'Fallida',
    ].map((label) => screen.getByText(label, { exact: true }));

    const toneOf = (index: number) => chips[index]!.closest('app-badge')!.className;
    expect(toneOf(1)).toContain('bg-success-soft');
    expect(toneOf(2)).toContain('bg-warning-soft');
    expect(toneOf(3)).toContain('bg-danger-soft');
    expect(toneOf(4)).toContain('bg-surface-sunken');
    expect(toneOf(5)).toContain('bg-danger-soft');
  });
});
