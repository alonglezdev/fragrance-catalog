import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { SyncSchedule } from '../api/api-models';

/** Reads whether the daily sync runs and when, for the sections of the panel that warn when it does not. */
@Injectable({ providedIn: 'root' })
export class SyncScheduleApi {
  /** The schedule of the daily sync. Must be called where injection works. */
  schedule(): HttpResourceRef<SyncSchedule | undefined> {
    return httpResource<SyncSchedule>(() => '/api/admin/sync/schedule');
  }
}
