import { AlertKey, CostChangeAlert, LowProfitAlert } from '../../../../core/api/api-models';
import {
  PanelLink,
  priceActionsOf,
  priceSourceLabels,
  profitNotes,
} from '../../../../core/price-source/price-source';
import { formatPercentChange } from '../../../../shared/util/format-percent-change';
import {
  profitNoticeClasses,
  profitTextClasses,
  profitTone,
} from '../../../../shared/util/profit-tone';
import { alertsLabels } from './alerts-labels';

/** An alert as both lists show it: the perfume, its cost, what it sells for now and where to fix it. */
export interface AlertRow {
  /** What the API needs to mark it as reviewed. */
  readonly key: AlertKey;
  /** Unique across both lists, to track the row. */
  readonly id: string;
  /** Brand of the perfume. */
  readonly brandName: string;
  /** Name customers see. */
  readonly displayName: string;
  /** Bottle size, such as "100 ml", or null when unknown. */
  readonly sizeText: string | null;
  /** Cost before the last update, only for a cost change. */
  readonly previousCost: number | null;
  /** Current supplier cost. */
  readonly cost: number;
  /** Signed change of the cost, such as "+20 %", only for a cost change. */
  readonly changeText: string | null;
  /** Price the perfume sells for with the current cost and rules. */
  readonly salePrice: number;
  /** Profit of that price. */
  readonly profit: number;
  /** Text color of the profit, from the panel's profit rule. */
  readonly profitClass: string;
  /** What a screen reader adds after a loss or a low profit, or null. */
  readonly profitNote: string | null;
  /** "Pierdes $1,524 en este perfume", only when the perfume sells below its cost. */
  readonly lossText: string | null;
  /** Soft danger background and text of that line. */
  readonly lossClasses: string;
  /** What sets the price: the general profit or an exception. */
  readonly sourceLabel: string;
  /** Where to fix the price. */
  readonly actions: readonly PanelLink[];
  /** "Revisada por Nelly, 17 dic", or null while pending. */
  readonly reviewText: string | null;
}

const sizeTextOf = (sizeMl: number | null): string | null =>
  sizeMl === null ? null : `${sizeMl} ml`;

const profitPartsOf = (profit: number, isLowProfit: boolean) => {
  const tone = profitTone(profit, isLowProfit);
  return {
    profitClass: profitTextClasses[tone],
    profitNote: tone === 'healthy' ? null : profitNotes[tone],
    lossText: tone === 'loss' ? alertsLabels.lossLine(profit) : null,
    lossClasses: profitNoticeClasses.loss,
  };
};

const sharedPartsOf = (alert: LowProfitAlert | CostChangeAlert, kind: AlertKey['kind']) => ({
  key: { productId: alert.productId, kind },
  id: `${kind}:${alert.productId}`,
  brandName: alert.brandName,
  displayName: alert.displayName,
  sizeText: sizeTextOf(alert.sizeMl),
  salePrice: alert.salePrice,
  profit: alert.profit,
  ...profitPartsOf(alert.profit, alert.isLowProfit),
  sourceLabel: priceSourceLabels[alert.appliedRuleType],
  actions: priceActionsOf(alert),
  reviewText: alert.review
    ? alertsLabels.reviewedBy(alert.review.reviewedBy, alert.review.reviewedAt)
    : null,
});

/** Row of a low profit alert. */
export function lowProfitRow(alert: LowProfitAlert): AlertRow {
  return {
    ...sharedPartsOf(alert, 'LowProfit'),
    previousCost: null,
    cost: alert.cost,
    changeText: null,
  };
}

/** Row of a cost change alert. */
export function costChangeRow(alert: CostChangeAlert): AlertRow {
  return {
    ...sharedPartsOf(alert, 'CostChange'),
    previousCost: alert.previousCost,
    cost: alert.currentCost,
    changeText: formatPercentChange(alert.changePercent),
  };
}
