import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import {
  BaseStrategy,
  PriceRange,
  PricingSettings,
  RoundingMode,
} from '../../../../../core/api/api-models';
import { ErrorMessage, formMessages } from '../../../../../core/errors/error-messages';
import { FieldCodes, fieldError } from '../../../../../core/errors/field-errors';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { ChoiceGroupComponent } from '../../../../../shared/ui/choice-group/choice-group.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import { SectionHeaderComponent } from '../../../../../shared/ui/section-header/section-header.component';
import { SelectFieldComponent } from '../../../../../shared/ui/select-field/select-field.component';
import { PricingChange } from '../../data-access/pricing-change';
import { percentExample, roundingOptions, strategyChoices } from '../../data-access/pricing-labels';
import {
  missingRangeValues,
  RangeDraft,
  rangeDefinitionsOf,
  hasSameRanges,
  rangeDraftsOf,
} from '../../data-access/range-drafts';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';
import { PricingActionBarComponent } from '../pricing-action-bar/pricing-action-bar.component';
import { PriceRangeEditorComponent } from '../price-range-editor/price-range-editor.component';
import { focusFirstError } from '../../../../../shared/util/focus-first-error';

type SettingsField =
  'activeBaseStrategy' | 'basePercent' | 'roundingMode' | 'minProfit' | 'costChangeAlertPercent';

const settingsFieldCodes: FieldCodes<SettingsField> = {
  activeBaseStrategy: ['UnknownBaseStrategy'],
  basePercent: ['BasePercentOutOfRange'],
  roundingMode: ['UnknownRoundingMode'],
  minProfit: ['NegativeMinProfit'],
  costChangeAlertPercent: ['CostChangeAlertPercentOutOfRange'],
};

const rangeTableCodes: readonly string[] = [
  'NoRanges',
  'RangesDoNotStartAtZero',
  'RangesHaveGap',
  'RangesOverlap',
  'LastRangeNotOpen',
  'OpenRangeNotLast',
];

const settingsCodes = new Set(Object.values<readonly string[]>(settingsFieldCodes).flat());

const isRangeError = (error: ErrorMessage): boolean =>
  error.position !== null || (error.code !== null && rangeTableCodes.includes(error.code));

const isBaseStrategy = (value: string): value is BaseStrategy =>
  strategyChoices.some((choice) => choice.value === value);

const isRoundingMode = (value: string): value is RoundingMode =>
  roundingOptions.some((option) => option.value === value);

/**
 * The general profit: by ranges of cost or one percent for all, the rounding and the alerts. "Revisar cambios" checks
 * the empty fields and asks for the review; nothing is saved from here.
 */
@Component({
  selector: 'app-general-profit-form',
  imports: [
    ButtonComponent,
    ChoiceGroupComponent,
    ErrorSummaryComponent,
    NumberFieldComponent,
    PriceRangeEditorComponent,
    PricingActionBarComponent,
    SectionHeaderComponent,
    SelectFieldComponent,
  ],
  templateUrl: './general-profit-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralProfitFormComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  /** General pricing settings saved today. */
  readonly settings = input.required<PricingSettings>();
  /** Ranges saved today, cheapest first. */
  readonly ranges = input.required<readonly PriceRange[]>();
  /** Errors the API found in the last proposal. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** Whether the screen waits for the API. */
  readonly isBusy = input(false);
  /** The administrator wants to review what the new general profit does to the prices. */
  readonly reviewRequested = output<PricingChange>();

  protected readonly strategyChoices = strategyChoices;
  protected readonly roundingOptions = [...roundingOptions];
  protected readonly strategy = linkedSignal<string>(() => this.settings().activeBaseStrategy);
  protected readonly basePercent = linkedSignal<number | null>(() => this.settings().basePercent);
  protected readonly roundingMode = linkedSignal<string>(() => this.settings().roundingMode);
  protected readonly minProfit = linkedSignal<number | null>(() => this.settings().minProfit);
  protected readonly costChangeAlertPercent = linkedSignal<number | null>(
    () => this.settings().costChangeAlertPercent,
  );
  protected readonly rows = linkedSignal<readonly RangeDraft[]>(() => rangeDraftsOf(this.ranges()));
  private readonly isSubmitted = signal(false);
  private readonly missingRanges = signal<readonly ErrorMessage[]>([]);

  private readonly isDirty = computed(() => {
    const settings = this.settings();
    return (
      this.strategy() !== settings.activeBaseStrategy ||
      this.basePercent() !== settings.basePercent ||
      this.roundingMode() !== settings.roundingMode ||
      this.minProfit() !== settings.minProfit ||
      this.costChangeAlertPercent() !== settings.costChangeAlertPercent ||
      !hasSameRanges(this.rows(), this.ranges())
    );
  });
  /** Whether the general profit differs from the saved one, every time that changes. */
  readonly dirtyChange = outputFromObservable(toObservable(this.isDirty));

  protected readonly isByPercent = computed(() => this.strategy() === 'Percent');
  protected readonly example = computed(() => percentExample(this.basePercent()));
  protected readonly rangeErrors = computed(() =>
    this.missingRanges().length > 0 ? this.missingRanges() : this.errors().filter(isRangeError),
  );
  protected readonly topErrors = computed(() =>
    this.errors().filter(
      (error) => !isRangeError(error) && (error.code === null || !settingsCodes.has(error.code)),
    ),
  );

  constructor() {
    effect(() => {
      if (this.errors().length > 0) {
        this.showFirstError();
      }
    });
  }

  protected errorOf(field: SettingsField, value: number | null): string | null {
    if (this.isSubmitted() && value === null) {
      return formMessages.requiredValue;
    }
    return fieldError(this.errors(), settingsFieldCodes, field);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.isSubmitted.set(true);
    const strategy = this.strategy();
    const roundingMode = this.roundingMode();
    const { basePercent, minProfit, costChangeAlertPercent } = this.values();
    const missingRanges = this.isByPercent() ? [] : missingRangeValues(this.rows());
    this.missingRanges.set(missingRanges);
    if (
      basePercent === null ||
      minProfit === null ||
      costChangeAlertPercent === null ||
      missingRanges.length > 0 ||
      !isBaseStrategy(strategy) ||
      !isRoundingMode(roundingMode)
    ) {
      this.showFirstError();
      return;
    }
    this.reviewRequested.emit({
      kind: 'general',
      settings: {
        activeBaseStrategy: strategy,
        basePercent,
        roundingMode,
        minProfit,
        costChangeAlertPercent,
      },
      ranges: this.isByPercent() ? null : rangeDefinitionsOf(this.rows()),
    });
  }

  private values(): {
    basePercent: number | null;
    minProfit: number | null;
    costChangeAlertPercent: number | null;
  } {
    return {
      basePercent: this.isByPercent() ? this.basePercent() : this.settings().basePercent,
      minProfit: this.minProfit(),
      costChangeAlertPercent: this.costChangeAlertPercent(),
    };
  }

  private showFirstError(): void {
    afterNextRender(() => focusFirstError(this.host.nativeElement), { injector: this.injector });
  }
}
