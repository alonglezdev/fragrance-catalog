import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { CurrentSync, PricingAlerts, SyncRunPage } from '../../../../core/api/api-models';

/** Reads what the summary of the panel shows. */
@Injectable({ providedIn: 'root' })
export class DashboardApi {
  /** Pricing alerts, to count them. */
  alerts(): HttpResourceRef<PricingAlerts | undefined> {
    return httpResource<PricingAlerts>(() => '/api/admin/pricing/alerts');
  }

  /** The sync queued or running; null when there is none (the API answers 204 with no body). */
  currentSync(): HttpResourceRef<CurrentSync | null | undefined> {
    return httpResource<CurrentSync | null>(() => '/api/admin/sync/current');
  }

  /** The most recent sync of the history. */
  latestRuns(): HttpResourceRef<SyncRunPage | undefined> {
    return httpResource<SyncRunPage>(() => ({
      url: '/api/admin/sync/runs',
      params: { Page: 1, PageSize: 1 },
    }));
  }
}
