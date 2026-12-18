import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CurrentSync, Dashboard } from '../../../../core/api/api-models';

/** Reads what the summary of the panel shows. */
@Injectable({ providedIn: 'root' })
export class DashboardApi {
  /** What needs attention today, the latest update and the daily schedule. */
  dashboard(): HttpResourceRef<Dashboard | undefined> {
    return httpResource<Dashboard>(() => '/api/admin/dashboard');
  }

  /** The sync queued or running; null when there is none (the API answers 204 with no body). */
  currentSync(): HttpResourceRef<CurrentSync | null | undefined> {
    return httpResource<CurrentSync | null>(() => '/api/admin/sync/current');
  }
}
