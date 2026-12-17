import { PriceAction, PriceRange, PriceRangeDefinition } from '../../../../core/api/api-models';
import { ErrorMessage, formMessages } from '../../../../core/errors/error-messages';

/** A range being edited: its fields may be empty until the administrator fills them. */
export interface RangeDraft {
  /** Stable key of the row on screen. */
  readonly key: number;
  /** Lowest cost of the range, included. */
  readonly minCost: number | null;
  /** Cost where the range stops, not included; empty on the last range for no limit. */
  readonly maxCost: number | null;
  /** Whether the range adds an amount or a percent of the cost. */
  readonly action: PriceAction;
  /** Amount or percent the range adds. */
  readonly value: number | null;
}

const defaultRangeAction: PriceAction = 'AddAmount';

let lastRowKey = 0;
const nextRowKey = (): number => ++lastRowKey;

/** The saved ranges as rows to edit. */
export function rangeDraftsOf(ranges: readonly PriceRange[]): RangeDraft[] {
  return ranges.map((range) => ({
    key: nextRowKey(),
    minCost: range.minCost,
    maxCost: range.maxCost,
    action: range.action,
    value: range.value,
  }));
}

/** A new row after the last one, starting where it ends and adding the same way. */
export function nextRangeDraft(rows: readonly RangeDraft[]): RangeDraft {
  const lastRow = rows.at(-1);
  return {
    key: nextRowKey(),
    minCost: lastRow?.maxCost ?? null,
    maxCost: null,
    action: lastRow?.action ?? defaultRangeAction,
    value: null,
  };
}

/** Empty fields the API cannot receive, each on its row; only the last range may have no limit. */
export function missingRangeValues(rows: readonly RangeDraft[]): ErrorMessage[] {
  return rows.flatMap((row, position) => {
    const isLast = position === rows.length - 1;
    const messages = [
      row.minCost === null ? formMessages.requiredMinCost : null,
      row.maxCost === null && !isLast ? formMessages.requiredMaxCost : null,
      row.value === null ? formMessages.requiredValue : null,
    ];
    return messages
      .filter((message) => message !== null)
      .map((message) => ({ code: null, message, position }));
  });
}

/** The rows as the API receives them. Call it only once no field is empty. */
export function rangeDefinitionsOf(rows: readonly RangeDraft[]): PriceRangeDefinition[] {
  return rows.map((row) => ({
    minCost: row.minCost ?? 0,
    maxCost: row.maxCost,
    action: row.action,
    value: row.value ?? 0,
  }));
}

/** Whether the rows on screen still say exactly what the saved ranges say, in the same order. */
export function hasSameRanges(rows: readonly RangeDraft[], ranges: readonly PriceRange[]): boolean {
  return (
    rows.length === ranges.length &&
    rows.every((row, position) => {
      const range = ranges[position];
      return (
        range !== undefined &&
        row.minCost === range.minCost &&
        row.maxCost === range.maxCost &&
        row.action === range.action &&
        row.value === range.value
      );
    })
  );
}
