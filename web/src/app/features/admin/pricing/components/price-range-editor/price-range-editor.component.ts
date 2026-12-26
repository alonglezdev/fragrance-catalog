import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { PriceAction } from '../../../../../core/api/api-models';
import { ErrorMessage } from '../../../../../core/errors/error-messages';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import { RowListDirective } from '../../../../../shared/ui/row-list/row-list.directive';
import { SegmentedControlComponent } from '../../../../../shared/ui/segmented-control/segmented-control.component';
import {
  rangeDraftCostText,
  rangeDraftValueText,
  rangeUnitOptions,
} from '../../data-access/pricing-labels';
import { nextRangeDraft, RangeDraft } from '../../data-access/range-drafts';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';

type RangeDraftChange = Partial<Omit<RangeDraft, 'key'>>;

const openRowIconPath = 'M6 15l6-6 6 6';
const closedRowIconPath = 'M6 9l6 6 6-6';

const isRangeAction = (value: string): value is PriceAction =>
  rangeUnitOptions.some((option) => option.value === value);

/**
 * Ranges of the general profit, each row written as a sentence: "De $0 a menos de $1,000 sumar $200". Rows can be
 * added, removed and edited. Errors with a position mark their row; the rest (gaps, overlaps) go above the table.
 * On a phone each row folds into one line of summary that opens to edit it; a new row and a row with errors open by
 * themselves. On a computer every row is open.
 */
@Component({
  selector: 'app-price-range-editor',
  imports: [
    ButtonComponent,
    ErrorSummaryComponent,
    NumberFieldComponent,
    RowListDirective,
    SegmentedControlComponent,
  ],
  templateUrl: './price-range-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceRangeEditorComponent {
  /** Rows being edited, cheapest first. */
  readonly rows = model.required<readonly RangeDraft[]>();
  /** Errors of the table; position is the row, null for the whole table. */
  readonly errors = input<readonly ErrorMessage[]>([]);

  protected readonly unitOptions = [...rangeUnitOptions];
  private readonly openedRowKeys = signal<ReadonlySet<number>>(new Set());
  protected readonly tableErrors = computed(() =>
    this.errors().filter((error) => error.position === null),
  );

  protected rowErrors(index: number): ErrorMessage[] {
    return this.errors().filter((error) => error.position === index);
  }

  protected hasRowErrors(index: number): boolean {
    return this.rowErrors(index).length > 0;
  }

  protected rowDescribedBy(index: number): string | null {
    return this.hasRowErrors(index) ? this.rowErrorId(index) : null;
  }

  protected rowClasses(index: number): string {
    const display = this.isRowOpen(index) ? 'flex' : 'hidden md:flex';
    const base = `${display} flex-col gap-3 py-4`;
    return this.hasRowErrors(index) ? `${base} rounded-control bg-danger-soft px-3` : base;
  }

  protected isRowOpen(index: number): boolean {
    const row = this.rows()[index];
    return this.hasRowErrors(index) || (row !== undefined && this.openedRowKeys().has(row.key));
  }

  protected toggleRow(index: number): void {
    const row = this.rows()[index];
    if (!row || this.hasRowErrors(index)) {
      return;
    }
    this.openedRowKeys.update((keys) => {
      const opened = new Set(keys);
      if (!opened.delete(row.key)) {
        opened.add(row.key);
      }
      return opened;
    });
  }

  protected chevronPath(index: number): string {
    return this.isRowOpen(index) ? openRowIconPath : closedRowIconPath;
  }

  protected rowId(index: number): string {
    return `rango-${index + 1}`;
  }

  protected costText(row: RangeDraft): string {
    return rangeDraftCostText(row);
  }

  protected valueText(row: RangeDraft): string {
    return rangeDraftValueText(row);
  }

  protected rowErrorId(index: number): string {
    return `rango-${index + 1}-errores`;
  }

  protected rowNumber(index: number): number {
    return index + 1;
  }

  protected isLastRow(index: number): boolean {
    return index === this.rows().length - 1;
  }

  protected updateRow(index: number, change: RangeDraftChange): void {
    this.rows.update((rows) =>
      rows.map((row, position) => (position === index ? { ...row, ...change } : row)),
    );
  }

  protected chooseUnit(index: number, value: string): void {
    if (isRangeAction(value)) {
      this.updateRow(index, { action: value });
    }
  }

  protected addRow(): void {
    const row = nextRangeDraft(this.rows());
    this.rows.update((rows) => [...rows, row]);
    this.openedRowKeys.update((keys) => new Set(keys).add(row.key));
  }

  protected removeRow(index: number): void {
    this.rows.update((rows) => rows.filter((_, position) => position !== index));
  }
}
