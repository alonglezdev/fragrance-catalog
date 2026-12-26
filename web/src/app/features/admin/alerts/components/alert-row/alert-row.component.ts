import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { TextActionDirective } from '../../../../../shared/ui/text-action/text-action.directive';
import { formatPrice } from '../../../../../shared/util/format-price';
import { PricePipe } from '../../../../../shared/util/price.pipe';
import { AlertRow } from '../../data-access/alert-row';
import { alertsLabels } from '../../data-access/alerts-labels';

/**
 * One alert: the perfume, what it earns or loses, its cost and price, and where to fix them. On a phone the profit sits
 * beside the name and the rest goes below; on a laptop each one has its column. In a group that shares a brand exception,
 * the brand and the link to fix it are said once above.
 */
@Component({
  selector: 'app-alert-row',
  imports: [PricePipe, ProductNameComponent, RouterLink, TextActionDirective],
  templateUrl: './alert-row.component.html',
  host: {
    class: 'grid grid-cols-3 items-start gap-x-4 gap-y-1 py-3 lg:grid-cols-12 lg:items-center',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertRowComponent {
  /** Alert to show. */
  readonly row = input.required<AlertRow>();
  /** Whether the row belongs to a group that already names its brand and its exception. */
  readonly isGrouped = input(false);
  /** Whether the alert is being marked as reviewed. */
  readonly isReviewing = input(false);
  /** The administrator marked the alert as reviewed. */
  readonly reviewed = output<AlertRow>();

  protected readonly labels = alertsLabels;
  protected readonly costText = computed(() => {
    const { previousCost, cost } = this.row();
    return previousCost === null ? formatPrice(cost) : alertsLabels.costChange(previousCost, cost);
  });
}
