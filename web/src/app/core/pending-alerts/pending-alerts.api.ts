import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PendingAlertCount } from '../api/api-models';

/** Reads how many pricing alerts nobody has reviewed, the same number the alert list counts. */
@Injectable({ providedIn: 'root' })
export class PendingAlertsApi {
  private readonly http = inject(HttpClient);

  /** The count of alerts still to review. */
  count(): Promise<PendingAlertCount> {
    return firstValueFrom(this.http.get<PendingAlertCount>('/api/admin/pricing/alerts/count'));
  }
}
