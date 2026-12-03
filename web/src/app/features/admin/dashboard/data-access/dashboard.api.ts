import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PricingAlerts } from '../../../../core/api/api-models';

/** Reads what the summary of the panel shows. */
@Injectable({ providedIn: 'root' })
export class DashboardApi {
  /** Pricing alerts, to count them. */
  alerts(): HttpResourceRef<PricingAlerts | undefined> {
    return httpResource<PricingAlerts>(() => '/api/admin/pricing/alerts');
  }
}
