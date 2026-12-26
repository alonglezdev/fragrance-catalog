import { describe, expect, it } from 'vitest';
import { SyncSchedule } from '../api/api-models';
import { syncScheduleNotice } from './sync-schedule-notice';

const now = new Date('2026-12-17T18:00:00Z');

const on = (nextRunAt: string): SyncSchedule => ({
  isDailySyncOn: true,
  dailySyncTime: '04:00:00',
  nextRunAt,
});

const off: SyncSchedule = { isDailySyncOn: false, dailySyncTime: '04:00:00', nextRunAt: null };

describe('syncScheduleNotice', () => {
  it('says the next run is tomorrow at the hour of Mexico City', () => {
    const notice = syncScheduleNotice(on('2026-12-18T10:00:00Z'), null, now);

    expect(notice).toEqual({ isOff: false, text: 'Próxima actualización: mañana 4:00 a.m.' });
  });

  it('says the next run is today when it has not passed yet', () => {
    const notice = syncScheduleNotice(on('2026-12-18T05:30:00Z'), null, now);

    expect(notice.text).toBe('Próxima actualización: hoy 11:30 p.m.');
  });

  it('warns that the daily sync is off and how many days ago the last one ran', () => {
    const notice = syncScheduleNotice(off, '2026-12-14T10:00:00Z', now);

    expect(notice).toEqual({
      isOff: true,
      text: 'Actualización diaria apagada · Última hace 3 días',
    });
  });

  it('counts a single day in singular', () => {
    expect(syncScheduleNotice(off, '2026-12-16T12:00:00Z', now).text).toBe(
      'Actualización diaria apagada · Última hace 1 día',
    );
  });

  it('counts hours when the last sync is from today', () => {
    expect(syncScheduleNotice(off, '2026-12-17T13:00:00Z', now).text).toBe(
      'Actualización diaria apagada · Última hace 5 horas',
    );
  });

  it('only warns that it is off when the history is empty, which the page already says', () => {
    expect(syncScheduleNotice(off, null, now).text).toBe('Actualización diaria apagada');
  });

  it('treats an on schedule without next run as off', () => {
    const notice = syncScheduleNotice({ ...on(''), nextRunAt: null }, null, now);

    expect(notice.isOff).toBe(true);
  });
});
