import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { PriceAction, PriceRange, PriceRangeDefinition } from '../../../../../core/api/api-models';
import { ErrorMessage, formMessages } from '../../../../../core/errors/error-messages';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../../../../../shared/ui/select-field/select-field.component';
import { priceActionLabels } from '../../data-access/pricing-labels';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';

interface RangeRow {
  readonly key: number;
  readonly minCost: number | null;
  readonly maxCost: number | null;
  readonly action: PriceAction;
  readonly value: number | null;
}

type RangeRowChange = Partial<Omit<RangeRow, 'key'>>;

const rangeActions: readonly PriceAction[] = ['AddAmount', 'AddPercent'];
const defaultRangeAction: PriceAction = 'AddPercent';

let lastRowKey = 0;
const nextRowKey = (): number => ++lastRowKey;

const rowOf = (range: PriceRange): RangeRow => ({
  key: nextRowKey(),
  minCost: range.minCost,
  maxCost: range.maxCost,
  action: range.action,
  value: range.value,
});

const isRangeAction = (value: string): value is PriceAction =>
  rangeActions.some((action) => action === value);

const missingValueErrors = (row: RangeRow, position: number, isLast: boolean): ErrorMessage[] => {
  const errors: ErrorMessage[] = [];
  if (row.minCost === null) {
    errors.push({ code: null, message: formMessages.requiredMinCost, position });
  }
  if (row.maxCost === null && !isLast) {
    errors.push({ code: null, message: formMessages.requiredMaxCost, position });
  }
  if (row.value === null) {
    errors.push({ code: null, message: formMessages.requiredValue, position });
  }
  return errors;
};

/**
 * Editable table of base price ranges. Rows can be added, removed and edited; the whole table is proposed at once.
 * Errors with a position mark their row, the rest (gaps, overlaps) go above the table.
 */
@Component({
  selector: 'app-price-range-editor',
  imports: [ButtonComponent, ErrorSummaryComponent, NumberFieldComponent, SelectFieldComponent],
  templateUrl: './price-range-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceRangeEditorComponent {
  /** Ranges saved today, cheapest first. */
  readonly ranges = input.required<readonly PriceRange[]>();
  /** Errors the API found in the last proposal; position is the row. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** Whether the page waits for the API. */
  readonly isBusy = input(false);
  /** The administrator wants to see what the new table would do to the prices. */
  readonly previewRequested = output<PriceRangeDefinition[]>();

  protected readonly actionOptions: SelectOption[] = rangeActions.map((action) => ({
    value: action,
    label: priceActionLabels[action],
  }));
  protected readonly rows = linkedSignal(() => this.ranges().map(rowOf));
  private readonly localErrors = signal<readonly ErrorMessage[]>([]);
  private readonly shownErrors = computed(() =>
    this.localErrors().length > 0 ? this.localErrors() : this.errors(),
  );
  protected readonly tableErrors = computed(() =>
    this.shownErrors().filter((error) => error.position === null),
  );

  protected rowErrors(index: number): ErrorMessage[] {
    return this.shownErrors().filter((error) => error.position === index);
  }

  protected hasRowErrors(index: number): boolean {
    return this.rowErrors(index).length > 0;
  }

  protected rowDescribedBy(index: number): string | null {
    return this.hasRowErrors(index) ? this.rowErrorId(index) : null;
  }

  protected maxCostHint(index: number): string | undefined {
    return index === this.rows().length - 1 ? 'Vacío: sin límite.' : undefined;
  }

  protected rowClasses(index: number): string {
    const base = 'grid gap-3 rounded-card border p-4 md:grid-cols-12 md:items-start';
    return this.hasRowErrors(index)
      ? `${base} border-danger bg-danger-soft`
      : `${base} border-border`;
  }

  protected rowErrorId(index: number): string {
    return `rango-${index + 1}-errores`;
  }

  protected rowNumber(index: number): number {
    return index + 1;
  }

  protected updateRow(index: number, change: RangeRowChange): void {
    this.rows.update((rows) =>
      rows.map((row, position) => (position === index ? { ...row, ...change } : row)),
    );
  }

  protected chooseAction(index: number, value: string): void {
    if (isRangeAction(value)) {
      this.updateRow(index, { action: value });
    }
  }

  protected addRow(): void {
    this.rows.update((rows) => {
      const lastRow = rows.at(-1);
      return [
        ...rows,
        {
          key: nextRowKey(),
          minCost: lastRow?.maxCost ?? null,
          maxCost: null,
          action: lastRow?.action ?? defaultRangeAction,
          value: null,
        },
      ];
    });
  }

  protected removeRow(index: number): void {
    this.rows.update((rows) => rows.filter((_, position) => position !== index));
    this.localErrors.set([]);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const rows = this.rows();
    const errors = rows.flatMap((row, index) =>
      missingValueErrors(row, index, index === rows.length - 1),
    );
    this.localErrors.set(errors);
    if (errors.length > 0) {
      return;
    }
    this.previewRequested.emit(
      rows.map((row) => ({
        minCost: row.minCost ?? 0,
        maxCost: row.maxCost,
        action: row.action,
        value: row.value ?? 0,
      })),
    );
  }
}
