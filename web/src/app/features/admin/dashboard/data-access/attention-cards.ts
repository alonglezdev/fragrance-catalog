import { Dashboard, SyncRun } from '../../../../core/api/api-models';
import { syncFailureHeadline } from '../../../../core/errors/sync-error-messages';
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
import { RuleTarget, targetPerfumeOf, targetText } from '../../../../core/price-source/rule-target';
import { PerfumeIdentity, perfumeText } from '../../../../shared/util/perfume-text';
import { dashboardLabels as labels } from './dashboard-labels';

/** How urgent a pending item is: money lost or an update broken, something to plan, or something to read. */
export type AttentionTone = 'danger' | 'warning' | 'neutral';

/** One example of a pending item, linked to where it is fixed. */
export interface AttentionRow {
  /** The perfume, or null when the example is a brand. */
  readonly perfume: PerfumeIdentity | null;
  /** What is happening to it, such as "pierdes $120". */
  readonly note: string;
  /** Where the line leads, with the whole line as its text. */
  readonly link: PanelLink;
}

/** Something the administrator should look at, with examples and the one action that deals with it. */
export interface AttentionCard {
  /** Stable name of the item. */
  readonly id: string;
  /** How urgent it is. */
  readonly tone: AttentionTone;
  /** The sentence with the count. */
  readonly title: string;
  /** A second line that explains it, or null. */
  readonly detail: string | null;
  /** The first examples. */
  readonly rows: readonly AttentionRow[];
  /** "y N más", leading to the rest, or null when every example is listed. */
  readonly more: PanelLink | null;
  /** The action of the item. */
  readonly action: PanelLink;
}

/** Days ahead the summary watches for exceptions that stop, as the API counts them. */
export const endingExceptionDays = 7;

const exampleCount = 3;

const moreLink = (count: number, shown: number, target: PanelLink): PanelLink | null =>
  count > shown ? { ...target, label: labels.more(count - shown) } : null;

const perfumeRow = (note: string, perfume: PricedPerfume & PerfumeIdentity): AttentionRow => {
  const target =
    isPricedByException(perfume) && perfume.appliedRuleId
      ? { path: adminExceptionPath(perfume.appliedRuleId) }
      : productsSearchLink(perfume);
  return { perfume, note, link: { ...target, label: labels.row(perfumeText(perfume), note) } };
};

const exceptionRow = (note: string, exception: RuleTarget & { ruleId: string }): AttentionRow => ({
  perfume: targetPerfumeOf(exception),
  note,
  link: {
    label: labels.row(targetText(exception), note),
    path: adminExceptionPath(exception.ruleId),
  },
});

const lossesCard = (dashboard: Dashboard): AttentionCard | null => {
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
    tone: 'danger',
    title: labels.lossTitle(count),
    detail: null,
    rows: examples.map((loss) => perfumeRow(labels.lossNote(loss.profit), loss)),
    more: moreLink(count, examples.length, action),
    action,
  };
};

const scheduledLossesCard = (dashboard: Dashboard): AttentionCard | null => {
  const scheduled = dashboard.scheduledLossExceptions;
  if (scheduled.length === 0) {
    return null;
  }
  const pricingLink: PanelLink = { label: labels.showInPricing, path: adminPricingPath };
  const examples = scheduled.slice(0, exampleCount);
  return {
    id: 'scheduled-losses',
    tone: 'danger',
    title: labels.scheduledLossTitle(scheduled.length),
    detail: null,
    rows: examples.map((exception) =>
      exceptionRow(
        labels.scheduledLossNote(exception.startsAt, exception.lossProductCount),
        exception,
      ),
    ),
    more: moreLink(scheduled.length, examples.length, pricingLink),
    action:
      scheduled.length === 1 && examples[0]
        ? { label: labels.editException, path: adminExceptionPath(examples[0].ruleId) }
        : pricingLink,
  };
};

const failedSyncCard = (latestRun: SyncRun | null): AttentionCard | null => {
  if (!latestRun) {
    return null;
  }
  const outcome = syncRunOutcome(latestRun);
  if (outcome !== 'Interrupted' && outcome !== 'Failed') {
    return null;
  }
  return {
    id: 'failed-sync',
    tone: 'danger',
    title: outcome === 'Interrupted' ? labels.interruptedTitle : labels.failedTitle,
    detail: syncFailureHeadline(latestRun),
    rows: [],
    more: null,
    action: { label: labels.showDetail, path: adminSyncRunPath(latestRun.id) },
  };
};

const dailySyncOffCard = (dashboard: Dashboard, now: Date): AttentionCard | null => {
  if (dashboard.schedule.isDailySyncOn) {
    return null;
  }
  const lastRun = dashboard.latestRun;
  return {
    id: 'daily-sync-off',
    tone: 'warning',
    title: labels.dailySyncOffTitle,
    detail: lastRun ? lastSyncAgoText(lastRun.finishedAt ?? lastRun.startedAt, now) : null,
    rows: [],
    more: null,
    action: { label: turnOnDailySyncLabel, path: adminSettingsPath },
  };
};

const endingCard = (dashboard: Dashboard): AttentionCard | null => {
  const { count, examples } = dashboard.endingExceptions;
  if (count === 0) {
    return null;
  }
  const action: PanelLink = { label: labels.showInPricing, path: adminPricingPath };
  return {
    id: 'ending',
    tone: 'warning',
    title: labels.endingTitle(count, endingExceptionDays),
    detail: null,
    rows: examples.map((exception) => exceptionRow(labels.endingNote(exception.endsAt), exception)),
    more: moreLink(count, examples.length, action),
    action,
  };
};

const alertsCard = (dashboard: Dashboard): AttentionCard | null => {
  const { count, examples, remainingCount } = dashboard.unreviewedAlerts;
  if (count === 0) {
    return null;
  }
  const action: PanelLink = { label: labels.goToAlerts, path: adminAlertsPath };
  return {
    id: 'alerts',
    tone: 'neutral',
    title: labels.alertsTitle(count),
    detail: null,
    rows: examples.map((alert) =>
      perfumeRow(
        alert.changePercent === null
          ? labels.lowProfitNote(alert.profit)
          : labels.costChangeNote(alert.changePercent),
        alert,
      ),
    ),
    more: remainingCount > 0 ? { ...action, label: labels.more(remainingCount) } : null,
    action,
  };
};

/**
 * What needs attention today, most urgent first: perfumes sold at a loss, offers that will sell at a loss, a broken
 * update, the daily update switched off, exceptions about to stop and alerts nobody has reviewed. Empty when all is fine.
 */
export function attentionCardsOf(dashboard: Dashboard, now: Date): AttentionCard[] {
  return [
    lossesCard(dashboard),
    scheduledLossesCard(dashboard),
    failedSyncCard(dashboard.latestRun),
    dailySyncOffCard(dashboard, now),
    endingCard(dashboard),
    alertsCard(dashboard),
  ].filter((card): card is AttentionCard => card !== null);
}
