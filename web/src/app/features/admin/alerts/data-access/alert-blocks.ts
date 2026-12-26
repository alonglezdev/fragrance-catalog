import { adminExceptionPath } from '../../../../core/navigation/admin-links';
import { exceptionActionLabels, PanelLink } from '../../../../core/price-source/price-source';
import { AlertRow } from './alert-row';

/** How many alerts of each kind are listed before "Ver más". */
export const shownAlertCount = 5;

/** The exception of a brand that several alerts share, named once above them. */
export interface AlertBrandGroup {
  /** Brand of the exception. */
  readonly brandName: string;
  /** How many pending alerts come from it, listed or not. */
  readonly count: number;
  /** Where the exception is edited, which fixes every alert of the group. */
  readonly action: PanelLink;
}

/** Alerts listed together: those of one brand exception, or the ones that stand on their own. */
export interface AlertBlock {
  /** Unique within its list. */
  readonly id: string;
  /** The brand exception they share, or null when each alert has its own way to be fixed. */
  readonly group: AlertBrandGroup | null;
  /** Alerts of the block. */
  readonly rows: readonly AlertRow[];
}

const soloBlockId = 'solo';

const groupOf = (exceptionId: string, rows: readonly AlertRow[]): AlertBrandGroup | null =>
  rows[0]
    ? {
        brandName: rows[0].brandName,
        count: rows.length,
        action: { label: exceptionActionLabels.edit, path: adminExceptionPath(exceptionId) },
      }
    : null;

/**
 * Puts together the alerts that one brand exception causes, so it is named and edited once instead of on every row. An
 * exception behind a single alert is no group. Those that stand on their own go first, in the order they came.
 */
export function alertBlocksOf(rows: readonly AlertRow[]): AlertBlock[] {
  const rowsByException = new Map<string, AlertRow[]>();
  for (const row of rows) {
    if (row.brandExceptionId) {
      const shared = rowsByException.get(row.brandExceptionId) ?? [];
      rowsByException.set(row.brandExceptionId, [...shared, row]);
    }
  }
  const groups = [...rowsByException].filter(([, shared]) => shared.length > 1);
  const groupedIds = new Set(groups.flatMap(([, shared]) => shared.map((row) => row.id)));
  const solo = rows.filter((row) => !groupedIds.has(row.id));
  return [
    ...(solo.length > 0 ? [{ id: soloBlockId, group: null, rows: solo }] : []),
    ...groups.map(([id, shared]) => ({ id, group: groupOf(id, shared), rows: shared })),
  ];
}

/** The first alerts of the blocks, up to a count, leaving out the blocks it does not reach. */
export function firstOfBlocks(blocks: readonly AlertBlock[], count: number): AlertBlock[] {
  let remaining = count;
  return blocks.flatMap((block) => {
    const rows = block.rows.slice(0, remaining);
    remaining -= rows.length;
    return rows.length > 0 ? [{ ...block, rows }] : [];
  });
}
