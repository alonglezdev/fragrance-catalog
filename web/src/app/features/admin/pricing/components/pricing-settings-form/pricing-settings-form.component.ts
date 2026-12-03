import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import {
  BaseStrategy,
  PricingSettings,
  PricingSettingsValues,
  RoundingMode,
} from '../../../../../core/api/api-models';
import { ErrorMessage, formMessages } from '../../../../../core/errors/error-messages';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../../../../../shared/ui/select-field/select-field.component';
import { baseStrategyLabels, roundingModeLabels } from '../../data-access/pricing-labels';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';

interface SettingsDraft {
  readonly activeBaseStrategy: BaseStrategy;
  readonly basePercent: number | null;
  readonly roundingMode: RoundingMode;
  readonly minProfit: number | null;
  readonly costChangeAlertPercent: number | null;
}

const optionsOf = (labels: Readonly<Record<string, string>>): SelectOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const isBaseStrategy = (value: string): value is BaseStrategy =>
  Object.hasOwn(baseStrategyLabels, value);
const isRoundingMode = (value: string): value is RoundingMode =>
  Object.hasOwn(roundingModeLabels, value);

/** Store-wide pricing settings: base strategy, global percentage, rounding, minimum profit and cost alert percentage. */
@Component({
  selector: 'app-pricing-settings-form',
  imports: [ButtonComponent, ErrorSummaryComponent, NumberFieldComponent, SelectFieldComponent],
  templateUrl: './pricing-settings-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingSettingsFormComponent {
  /** Settings saved today. */
  readonly settings = input.required<PricingSettings>();
  /** Errors the API found in the last proposal. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** Whether the page waits for the API. */
  readonly isBusy = input(false);
  /** The administrator wants to see what the new settings would do to the prices. */
  readonly previewRequested = output<PricingSettingsValues>();

  protected readonly strategyOptions = optionsOf(baseStrategyLabels);
  protected readonly roundingOptions = optionsOf(roundingModeLabels);
  protected readonly draft = linkedSignal<SettingsDraft>(() => ({ ...this.settings() }));
  protected readonly isSubmitted = linkedSignal({
    source: this.settings,
    computation: () => false,
  });
  protected readonly requiredMessage = formMessages.requiredValue;

  protected chooseStrategy(value: string): void {
    if (isBaseStrategy(value)) {
      this.draft.update((draft) => ({ ...draft, activeBaseStrategy: value }));
    }
  }

  protected chooseRounding(value: string): void {
    if (isRoundingMode(value)) {
      this.draft.update((draft) => ({ ...draft, roundingMode: value }));
    }
  }

  protected setNumber(
    field: 'basePercent' | 'minProfit' | 'costChangeAlertPercent',
    value: number | null,
  ): void {
    this.draft.update((draft) => ({ ...draft, [field]: value }));
  }

  protected missingError(value: number | null): string | null {
    return this.isSubmitted() && value === null ? this.requiredMessage : null;
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.isSubmitted.set(true);
    const { basePercent, minProfit, costChangeAlertPercent } = this.draft();
    if (basePercent === null || minProfit === null || costChangeAlertPercent === null) {
      return;
    }
    this.previewRequested.emit({ ...this.draft(), basePercent, minProfit, costChangeAlertPercent });
  }
}
