import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PricingAlerts } from '../../../../core/api/api-models';

/** Reads the pricing alerts of the panel. */
@Injectable({ providedIn: 'root' })
export class AlertsApi {
  /** Products earning less than the minimum and products whose cost moved too much in the last sync. */
  alerts(): HttpResourceRef<PricingAlerts | undefined> {
    return httpResource<PricingAlerts>(() => '/api/admin/pricing/alerts');
  }
}
