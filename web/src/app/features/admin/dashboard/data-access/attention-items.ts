import { Dashboard, SyncRun } from '../../../../core/api/api-models';
import {
  adminAlertsPath,
  adminExceptionPath,
  adminPricingPath,
  adminProductsPath,
  adminSettingsPath,
  adminSyncRunPath,
  productStateParam,
  productsWithLossValue,
} from '../../../../core/navigation/admin-links';
import {
  isPricedByException,
  PanelLink,
  PricedPerfume,
  productsSearchLink,
} from '../../../../core/price-source/price-source';
import { syncRunOutcome } from '../../../../core/sync-outcome/sync-run-outcome';
import {
  lastSyncAgoText,
  turnOnDailySyncLabel,
} from '../../../../core/sync-schedule/sync-schedule-notice';
import { RuleTarget, targetPerfumeOf } from '../../../../core/price-source/rule-target';
import { PerfumeIdentity } from '../../../../shared/util/perfume-text';
import { dashboardLabels as labels } from './dashboard-labels';

/** One example of a pending item, linked to where it is fixed. */
export interface AttentionRow extends Pick<PanelLink, 'path' | 'queryParams'> {
  /** Unique within its item. */
  readonly id: string;
  /** The perfume, or null when the example is a brand. */
  readonly perfume: PerfumeIdentity | null;
  /** Name of the perfume or the brand. */
  readonly name: string;
  /** What is happening to it, one line each, such as "pierdes $120". */
  readonly notes: readonly string[];
  /** Whether the note is money lost today, which the panel writes in the danger color. */
  readonly isLoss: boolean;
}

/** Something the administrator should look at, with examples and the one action that deals with it. */
export interface AttentionItem {
  /** Stable name of the item. */
  readonly id: string;
  /** The sentence with the count. */
  readonly title: string;
  /** Lines that explain it, or none when the title says it all. */
  readonly details: readonly string[];
  /** The first examples. */
  readonly rows: readonly AttentionRow[];
  /** The action of the item. */
  readonly action: PanelLink;
}

/** Days ahead the summary watches for exceptions that stop, as the API counts them. */
export const endingExceptionDays = 7;

const exampleCount = 3;

const perfumeRow = (note: string, perfume: PricedPerfume & PerfumeIdentity): AttentionRow => {
  const { path, queryParams } =
    isPricedByException(perfume) && perfume.appliedRuleId
      ? { path: adminExceptionPath(perfume.appliedRuleId), queryParams: undefined }
      : productsSearchLink(perfume);
  return {
    id: perfume.productId,
    perfume,
    name: perfume.displayName,
    notes: [note],
    isLoss: false,
    path,
    ...(queryParams ? { queryParams } : {}),
  };
};

const lossRow = (loss: PricedPerfume & PerfumeIdentity & { profit: number }): AttentionRow => ({
  ...perfumeRow(labels.lossNote(loss.profit), loss),
  isLoss: true,
});

const exceptionRow = (
  notes: readonly string[],
  exception: RuleTarget & { ruleId: string },
): AttentionRow => ({
  id: exception.ruleId,
  perfume: targetPerfumeOf(exception),
  name: exception.targetName,
  notes,
  isLoss: false,
  path: adminExceptionPath(exception.ruleId),
});

const lossesItem = (dashboard: Dashboard): AttentionItem | null => {
  const { count, examples } = dashboard.lossProducts;
  if (count === 0) {
    return null;
  }
  const action: PanelLink = {
    label: labels.showInProducts,
    path: adminProductsPath,
    queryParams: { [productStateParam]: productsWithLossValue },
  };
  return {
    id: 'losses',
    title: labels.lossTitle(count),
    details: [],
    rows: examples.map(lossRow),
    action,
  };
};

const scheduledLossesItem = (dashboard: Dashboard): AttentionItem | null => {
  const scheduled = dashboard.scheduledLossExceptions;
  if (scheduled.length === 0) {
    return null;
  }
  const pricingLink: PanelLink = { label: labels.showInPricing, path: adminPricingPath };
  const examples = scheduled.slice(0, exampleCount);
  return {
    id: 'scheduled-losses',
    title: labels.scheduledLossTitle(scheduled.length),
    details: [],
    rows: examples.map((exception) =>
      exceptionRow(
        labels.scheduledLossNotes(exception.startsAt, exception.lossProductCount),
        exception,
      ),
    ),
    action:
      scheduled.length === 1 && examples[0]
        ? { label: labels.editException, path: adminExceptionPath(examples[0].ruleId) }
        : pricingLink,
  };
};

const failedSyncItem = (latestRun: SyncRun | null): AttentionItem | null => {
  if (!latestRun) {
    return null;
  }
  const outcome = syncRunOutcome(latestRun);
  if (outcome !== 'Interrupted' && outcome !== 'Failed') {
    return null;
  }
  return {
    id: 'failed-sync',
    title: outcome === 'Interrupted' ? labels.interruptedTitle : labels.failedTitle,
    details: labels.failedSyncDetails(latestRun),
    rows: [],
    action: { label: labels.showDetail, path: adminSyncRunPath(latestRun.id) },
  };
};

const dailySyncOffItem = (dashboard: Dashboard, now: Date): AttentionItem | null => {
  if (dashboard.schedule.isDailySyncOn) {
    return null;
  }
  const lastRun = dashboard.latestRun;
  return {
    id: 'daily-sync-off',
    title: labels.dailySyncOffTitle,
    details: lastRun ? [lastSyncAgoText(lastRun.finishedAt ?? lastRun.startedAt, now)] : [],
    rows: [],
    action: { label: turnOnDailySyncLabel, path: adminSettingsPath },
  };
};

const endingItem = (dashboard: Dashboard): AttentionItem | null => {
  const { count, examples } = dashboard.endingExceptions;
  if (count === 0) {
    return null;
  }
  const action: PanelLink = { label: labels.showInPricing, path: adminPricingPath };
  return {
    id: 'ending',
    title: labels.endingTitle(count, endingExceptionDays),
    details: [],
    rows: examples.map((exception) =>
      exceptionRow([labels.endingNote(exception.endsAt)], exception),
    ),
    action,
  };
};

const alertRow = (alert: Dashboard['unreviewedAlerts']['examples'][number]): AttentionRow => {
  if (alert.changePercent !== null) {
    return perfumeRow(labels.costChangeNote(alert.changePercent), alert);
  }
  return alert.profit < 0 ? lossRow(alert) : perfumeRow(labels.lowProfitNote(alert.profit), alert);
};

const alertsItem = (dashboard: Dashboard): AttentionItem | null => {
  const { count, examples } = dashboard.unreviewedAlerts;
  if (count === 0) {
    return null;
  }
  const action: PanelLink = { label: labels.goToAlerts, path: adminAlertsPath };
  return {
    id: 'alerts',
    title: labels.alertsTitle(count),
    details: [],
    rows: examples.map(alertRow),
    action,
  };
};

/**
 * What needs attention today, most urgent first: perfumes sold at a loss, offers that will sell at a loss, a broken
 * update, the daily update switched off, exceptions about to stop and alerts nobody has reviewed. Empty when all is fine.
 */
export function attentionItemsOf(dashboard: Dashboard, now: Date): AttentionItem[] {
  return [
    lossesItem(dashboard),
    scheduledLossesItem(dashboard),
    failedSyncItem(dashboard.latestRun),
    dailySyncOffItem(dashboard, now),
    endingItem(dashboard),
    alertsItem(dashboard),
  ].filter((item): item is AttentionItem => item !== null);
}
