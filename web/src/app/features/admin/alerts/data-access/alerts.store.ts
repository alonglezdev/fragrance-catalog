import { computed, inject, Injectable, signal } from '@angular/core';
import { AlertKey, AlertReview, PricingAlerts } from '../../../../core/api/api-models';
import { SessionService } from '../../../../core/auth/session.service';
import { firstErrorMessage } from '../../../../core/errors/error-messages';
import { PendingAlertsService } from '../../../../core/pending-alerts/pending-alerts.service';
import { ToastService } from '../../../../core/toast/toast.service';
import { AlertRow, costChangeRow, lowProfitRow } from './alert-row';
import { alertsLabels } from './alerts-labels';
import { AlertsApi } from './alerts.api';

/** The rows of one list, split into the ones still to review and the ones already reviewed. */
export interface AlertGroups {
  /** Alerts nobody has reviewed with the data they show now. */
  readonly pending: readonly AlertRow[];
  /** Alerts already reviewed, with who and when. */
  readonly reviewed: readonly AlertRow[];
}

const groupsOf = (rows: readonly AlertRow[]): AlertGroups => ({
  pending: rows.filter((row) => row.reviewText === null),
  reviewed: rows.filter((row) => row.reviewText !== null),
});

const sameKey = (left: AlertKey, right: AlertKey): boolean =>
  left.productId === right.productId && left.kind === right.kind;

/**
 * State of the alerts page: the lists and the reviews. A review shows on screen as soon as the API accepts it, under the
 * name of the current administrator, without loading the lists again, and its toast offers to undo it for a few seconds.
 */
@Injectable()
export class AlertsStore {
  private readonly api = inject(AlertsApi);
  private readonly session = inject(SessionService);
  private readonly toastService = inject(ToastService);
  private readonly pendingAlerts = inject(PendingAlertsService);
  private readonly alerts = this.api.alerts();
  private readonly reviewing = signal<ReadonlySet<string>>(new Set());

  private readonly lowProfitRows = computed(() =>
    (this.alerts.value()?.lowProfit ?? []).map(lowProfitRow),
  );

  /** Perfumes that sell below their cost: low profit alerts with a profit under zero, listed first. */
  readonly losses = computed(() => groupsOf(this.lowProfitRows().filter((row) => row.profit < 0)));
  /** Perfumes that earn something, but less than the minimum. */
  readonly lowProfit = computed(() =>
    groupsOf(this.lowProfitRows().filter((row) => row.profit >= 0)),
  );
  /** Perfumes whose cost moved more than the configured percentage in the last sync. */
  readonly costChanges = computed(() =>
    groupsOf((this.alerts.value()?.costChanges ?? []).map(costChangeRow)),
  );
  /** Alerts still to review in both lists. */
  readonly pendingCount = computed(
    () =>
      this.losses().pending.length +
      this.lowProfit().pending.length +
      this.costChanges().pending.length,
  );
  /** Whether any perfume sells below its cost, reviewed or not, so the page shows that group. */
  readonly hasLosses = computed(
    () => this.losses().pending.length + this.losses().reviewed.length > 0,
  );
  /** Profit under which a perfume raises a low profit alert, as configured in Precios. */
  readonly minProfit = computed(() => this.alerts.value()?.minProfit ?? 0);
  /** Change of cost, in percent, above which a perfume raises a cost change alert. */
  readonly costChangeAlertPercent = computed(
    () => this.alerts.value()?.costChangeAlertPercent ?? 0,
  );
  /** Alerts being marked as reviewed one by one, by row id. */
  readonly reviewingIds = this.reviewing.asReadonly();
  /** Whether every pending alert is being marked at once. */
  readonly isReviewingAll = signal(false);
  /** Whether the alerts are loading for the first time or again after an error. */
  readonly isLoading = computed(() => this.alerts.isLoading() && !this.alerts.hasValue());
  /** Message of a failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.alerts.error();
    return error ? firstErrorMessage(error) : null;
  });

  /** Loads the alerts again. */
  retry(): void {
    this.alerts.reload();
  }

  /** Marks one alert as reviewed. */
  async review(row: AlertRow): Promise<void> {
    this.reviewing.update((ids) => new Set([...ids, row.id]));
    try {
      await this.markReviewed([row.key]);
    } finally {
      this.reviewing.update((ids) => new Set([...ids].filter((id) => id !== row.id)));
    }
  }

  /** Marks every pending alert of every list as reviewed. */
  async reviewAll(): Promise<void> {
    const keys = [
      ...this.losses().pending,
      ...this.lowProfit().pending,
      ...this.costChanges().pending,
    ].map((row) => row.key);
    if (keys.length === 0) {
      return;
    }
    this.isReviewingAll.set(true);
    try {
      await this.markReviewed(keys);
    } finally {
      this.isReviewingAll.set(false);
    }
  }

  private async markReviewed(keys: readonly AlertKey[]): Promise<void> {
    try {
      const { pendingCount } = await this.api.review(keys);
      this.pendingAlerts.update(pendingCount);
    } catch (error) {
      this.toastService.error(firstErrorMessage(error));
      return;
    }
    this.showReview(keys, {
      reviewedBy: this.session.name() ?? this.session.email() ?? '',
      reviewedAt: new Date().toISOString(),
    });
    this.toastService.success(
      keys.length === 1 ? alertsLabels.reviewedOne : alertsLabels.reviewedMany(keys.length),
      { label: alertsLabels.undo, run: () => void this.undoReview(keys) },
    );
  }

  private async undoReview(keys: readonly AlertKey[]): Promise<void> {
    try {
      const { pendingCount } = await this.api.undoReview(keys);
      this.pendingAlerts.update(pendingCount);
    } catch (error) {
      this.toastService.error(firstErrorMessage(error));
      return;
    }
    this.showReview(keys, null);
    this.toastService.success(
      keys.length === 1 ? alertsLabels.undone : alertsLabels.undoneMany(keys.length),
    );
  }

  private showReview(keys: readonly AlertKey[], review: AlertReview | null): void {
    const pendingChange = review ? -keys.length : keys.length;
    const isReviewed = (key: AlertKey) => keys.some((reviewedKey) => sameKey(reviewedKey, key));
    this.alerts.value.update((alerts): PricingAlerts | undefined =>
      alerts
        ? {
            ...alerts,
            lowProfit: alerts.lowProfit.map((alert) =>
              isReviewed({ productId: alert.productId, kind: 'LowProfit' })
                ? { ...alert, review }
                : alert,
            ),
            costChanges: alerts.costChanges.map((alert) =>
              isReviewed({ productId: alert.productId, kind: 'CostChange' })
                ? { ...alert, review }
                : alert,
            ),
            pendingCount: Math.max(alerts.pendingCount + pendingChange, 0),
          }
        : alerts,
    );
  }
}
