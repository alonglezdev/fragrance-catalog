import { endDateText, endsAtOf, startDateText, startsAtOf } from './rule-dates';

describe('rule dates', () => {
  it('turns a last day into the next midnight and back, so the whole day counts', () => {
    const endsAt = endsAtOf('2026-12-31');

    expect(endsAt).toBe(new Date(2027, 0, 1).toISOString());
    expect(endDateText(endsAt)).toBe('2026-12-31');
  });

  it('round-trips a first day', () => {
    expect(startDateText(startsAtOf('2026-12-24'))).toBe('2026-12-24');
  });

  it('rejects what is not a date', () => {
    expect(startsAtOf('mañana')).toBeNull();
  });
});
