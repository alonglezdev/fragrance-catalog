import { computed, inject, Injectable } from '@angular/core';
import { DashboardApi } from './dashboard.api';

/** State of the summary of the panel. */
@Injectable()
export class DashboardStore {
  private readonly alerts = inject(DashboardApi).alerts();

  /** Products with a low profit or a big cost change, or null until they load. */
  readonly alertCount = computed(() => {
    const alerts = this.alerts.value();
    return alerts ? alerts.lowProfit.length + alerts.costChanges.length : null;
  });
  /** Whether the alerts are loading. */
  readonly isLoadingAlerts = computed(() => this.alerts.isLoading());
  /** Whether the alerts failed to load. */
  readonly hasAlertsError = computed(() => this.alerts.status() === 'error');

  /** Loads the alerts again. */
  retryAlerts(): void {
    this.alerts.reload();
  }
}
