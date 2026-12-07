import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PriceRange, PricingSettings } from '../../../../../core/api/api-models';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../../shared/ui/card/card.component';
import {
  addedValueText,
  percentStrategyText,
  pricingDetailsText,
  rangeCostText,
} from '../../data-access/pricing-labels';

/** The general profit in plain words: one line per range, or the percent, and the rounding and minimum profit. */
@Component({
  selector: 'app-general-profit-card',
  imports: [ButtonComponent, CardComponent, RouterLink],
  templateUrl: './general-profit-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralProfitCardComponent {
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
  protected readonly detailsText = computed(() => pricingDetailsText(this.settings()));
}
