import { AlertKey, CostChangeAlert, LowProfitAlert } from '../../../../core/api/api-models';
import { PanelLink, priceActionsOf, profitNotes } from '../../../../core/price-source/price-source';
import { formatPercentChange } from '../../../../shared/util/format-percent-change';
import { PerfumeIdentity, perfumeText } from '../../../../shared/util/perfume-text';
import { profitTextClasses, profitTone } from '../../../../shared/util/profit-tone';
import { alertsLabels } from './alerts-labels';

/** An alert as both lists show it: the perfume, its cost, what it sells for now and where to fix it. */
export interface AlertRow {
  /** What the API needs to mark it as reviewed. */
  readonly key: AlertKey;
  /** Unique across both lists, to track the row. */
  readonly id: string;
  /** Brand of the perfume. */
  readonly brandName: string;
  /** Perfume of the alert. */
  readonly perfume: PerfumeIdentity;
  /** The perfume in one line, for accessible names. */
  readonly perfumeText: string;
  /** Cost before the last update, only for a cost change. */
  readonly previousCost: number | null;
  /** Current supplier cost. */
  readonly cost: number;
  /** Signed change of the cost, such as "+20 %", only for a cost change. */
  readonly changeText: string | null;
  /** Price the perfume sells for with the current cost and rules. */
  readonly salePrice: number;
  /** Profit of that price, negative when it sells below its cost. */
  readonly profit: number;
  /** The profit in words: "Ganas $87" or "Pierdes $1,524". */
  readonly profitText: string;
  /** Text color of the profit, from the panel's profit rule. */
  readonly profitClass: string;
  /** What a screen reader adds after a low profit, which sighted users read from its color, or null. */
  readonly profitNote: string | null;
  /** Exception of the brand that sets the price, which other perfumes of the brand share, or null. */
  readonly brandExceptionId: string | null;
  /** Where to fix the price. */
  readonly actions: readonly PanelLink[];
  /** "Revisada por Nelly, 17 dic", or null while pending. */
  readonly reviewText: string | null;
}

const profitPartsOf = (profit: number, isLowProfit: boolean) => {
  const tone = profitTone(profit, isLowProfit);
  return {
    profitClass: profitTextClasses[tone],
    profitText: alertsLabels.profitText(profit),
    profitNote: tone === 'low' ? profitNotes.low : null,
  };
};

const sharedPartsOf = (alert: LowProfitAlert | CostChangeAlert, kind: AlertKey['kind']) => ({
  key: { productId: alert.productId, kind },
  id: `${kind}:${alert.productId}`,
  brandName: alert.brandName,
  perfume: alert,
  perfumeText: perfumeText(alert),
  salePrice: alert.salePrice,
  profit: alert.profit,
  ...profitPartsOf(alert.profit, alert.isLowProfit),
  brandExceptionId: alert.appliedRuleType === 'BrandRule' ? alert.appliedRuleId : null,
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
