import { calendarDay, dayText, momentText, timeText, weekdayMomentText } from './panel-dates';

describe('panel dates', () => {
  const now = new Date('2026-12-17T18:00:00Z');

  it('writes a moment of the current year without the year, with a 12 hour clock', () => {
    expect(momentText(new Date('2026-12-07T07:51:00Z'), now)).toBe('7 dic, 1:51 a.m.');
  });

  it('adds the year to a moment of another year', () => {
    expect(momentText(new Date('2025-12-07T07:51:00Z'), now)).toBe('7 dic 2025, 1:51 a.m.');
  });

  it('reads the day in Mexico City time', () => {
    expect(dayText(new Date('2026-12-08T05:00:00Z'), now)).toBe('7 dic');
    expect(dayText(new Date('2027-01-02T18:00:00Z'), now)).toBe('2 ene 2027');
  });

  it('writes the next update with its day of the week', () => {
    expect(weekdayMomentText(new Date('2026-12-19T10:00:00Z'), now)).toBe('sáb 19 dic, 4:00 a.m.');
  });

  it('writes afternoon times with p.m.', () => {
    expect(timeText(new Date('2026-12-19T22:30:00Z'))).toBe('4:30 p.m.');
  });

  it('gives the calendar day of the store', () => {
    expect(calendarDay(new Date('2026-12-18T05:30:00Z'))).toBe('2026-12-17');
  });
});
