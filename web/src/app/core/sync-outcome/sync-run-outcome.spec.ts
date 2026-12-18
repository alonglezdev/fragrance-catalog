import { syncRunOutcome, syncRunOutcomeLabels } from './sync-run-outcome';

describe('syncRunOutcome', () => {
  const outcomeLabel = (
    status: 'Running' | 'Succeeded' | 'Failed',
    failureReason: 'Interrupted' | 'Cancelled' | 'TooManyFailedPages' | null = null,
    errorCount = 0,
  ) => syncRunOutcomeLabels[syncRunOutcome({ status, failureReason, errorCount })];

  it('names a running update and a finished one, with or without perfumes that failed', () => {
    expect(outcomeLabel('Running')).toBe('En curso');
    expect(outcomeLabel('Succeeded')).toBe('Finalizada');
    expect(outcomeLabel('Succeeded', null, 3)).toBe('Finalizada con errores');
  });

  it('tells an interrupted, a cancelled and a failed update apart', () => {
    expect(outcomeLabel('Failed', 'Interrupted', 1)).toBe('Interrumpida');
    expect(outcomeLabel('Failed', 'Cancelled', 1)).toBe('Cancelada');
    expect(outcomeLabel('Failed', 'TooManyFailedPages', 40)).toBe('Fallida');
    expect(outcomeLabel('Failed')).toBe('Fallida');
  });
});
