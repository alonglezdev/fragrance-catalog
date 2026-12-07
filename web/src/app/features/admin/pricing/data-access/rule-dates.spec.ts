import { dayText, endDateText, endsAtOf, startDateText, startsAtOf } from './rule-dates';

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

  it('writes a day in words, with the year only when it is another one', () => {
    const now = new Date(2026, 11, 3);

    expect(dayText(new Date(2026, 11, 31), now)).toBe('31 de diciembre');
    expect(dayText(new Date(2027, 0, 2), now)).toBe('2 de enero de 2027');
  });
});
