import { computed, inject, Injectable } from '@angular/core';
import { errorMessagesOf } from '../../../../core/errors/error-messages';
import { AlertsApi } from './alerts.api';

/** State of the alerts page: the two lists, loaded together. */
@Injectable()
export class AlertsStore {
  private readonly alerts = inject(AlertsApi).alerts();

  /** Products earning less than the minimum. */
  readonly lowProfit = computed(() => this.alerts.value()?.lowProfit ?? []);
  /** Products whose cost moved more than the configured percentage in the last sync. */
  readonly costChanges = computed(() => this.alerts.value()?.costChanges ?? []);
  /** Whether the alerts are loading. */
  readonly isLoading = computed(() => this.alerts.isLoading());
  /** Message of a failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.alerts.error();
    return error ? (errorMessagesOf(error)[0]?.message ?? null) : null;
  });

  /** Loads the alerts again. */
  retry(): void {
    this.alerts.reload();
  }
}
