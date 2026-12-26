import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AlertKey, PendingAlertCount, PricingAlerts } from '../../../../core/api/api-models';

const alertsPath = '/api/admin/pricing/alerts';

/** Reads the pricing alerts of the panel and marks them as reviewed. */
@Injectable({ providedIn: 'root' })
export class AlertsApi {
  private readonly http = inject(HttpClient);

  /** Perfumes earning less than the minimum and perfumes whose cost moved too much in the last sync, priced as today. */
  alerts(): HttpResourceRef<PricingAlerts | undefined> {
    return httpResource<PricingAlerts>(() => alertsPath);
  }

  /** Marks alerts as reviewed by the current administrator; answers how many are still pending. */
  review(alerts: readonly AlertKey[]): Promise<PendingAlertCount> {
    return firstValueFrom(this.http.post<PendingAlertCount>(`${alertsPath}/reviews`, { alerts }));
  }

  /** Takes back the reviews of these alerts, so they are pending again; answers how many are pending afterwards. */
  undoReview(alerts: readonly AlertKey[]): Promise<PendingAlertCount> {
    return firstValueFrom(
      this.http.post<PendingAlertCount>(`${alertsPath}/reviews/undo`, { alerts }),
    );
  }
}
