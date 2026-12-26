import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PriceRange, PricingSettings } from '../../../../../core/api/api-models';
import { RowListDirective } from '../../../../../shared/ui/row-list/row-list.directive';
import { SectionHeaderComponent } from '../../../../../shared/ui/section-header/section-header.component';
import { TextActionDirective } from '../../../../../shared/ui/text-action/text-action.directive';
import {
  addedValueText,
  percentStrategyText,
  pricingDetails,
  rangeCostText,
} from '../../data-access/pricing-labels';

/** The general profit in plain words: one line per range, or the percent, and the rounding and minimum profit. */
@Component({
  selector: 'app-general-profit-summary',
  imports: [RouterLink, RowListDirective, SectionHeaderComponent, TextActionDirective],
  templateUrl: './general-profit-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralProfitSummaryComponent {
  /** General pricing settings. */
  readonly settings = input.required<PricingSettings>();
  /** Ranges of the general profit, cheapest first. */
  readonly ranges = input.required<readonly PriceRange[]>();
  /** Address of the screen that changes the general profit. */
  readonly editLink = input.required<string>();

  protected readonly isByRanges = computed(() => this.settings().activeBaseStrategy === 'Ranges');
  protected readonly rangeLines = computed(() =>
    this.ranges().map((range) => ({
      id: range.id,
      cost: rangeCostText(range),
      added: addedValueText(range.action, range.value),
    })),
  );
  protected readonly percentText = computed(() => percentStrategyText(this.settings().basePercent));
  protected readonly details = computed(() => pricingDetails(this.settings()));
}
