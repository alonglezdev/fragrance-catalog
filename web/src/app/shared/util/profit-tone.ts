/**
 * How a profit reads in the whole panel: below zero the store loses money (danger), under the minimum it earns too little
 * (warning), and otherwise it is fine and needs no color, because color only marks what to fix. One rule, so the tester,
 * the products and the review never disagree.
 */
export type ProfitTone = 'loss' | 'low' | 'healthy';

/** Tone of a profit, from the profit and whether the API flagged it as under the minimum. */
export function profitTone(profit: number, isLowProfit: boolean): ProfitTone {
  if (profit < 0) {
    return 'loss';
  }
  return isLowProfit ? 'low' : 'healthy';
}

/** Text color of a profit figure for each tone. */
export const profitTextClasses: Readonly<Record<ProfitTone, string>> = {
  loss: 'text-danger',
  low: 'text-warning',
  healthy: 'text-ink',
};
