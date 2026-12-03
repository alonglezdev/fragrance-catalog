import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CostChangeAlert } from '../../../../../core/api/api-models';
import { adminProductsPath, productSearchParam } from '../../../../../core/navigation/admin-links';
import { formatPercentChange } from '../../../../../shared/util/format-percent-change';
import { PricePipe } from '../../../../../shared/util/price.pipe';

/** Products whose cost moved too much in the last sync, with the cost before and after and a link to each one. */
@Component({
  selector: 'app-cost-change-alert-list',
  imports: [RouterLink, PricePipe],
  templateUrl: './cost-change-alert-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CostChangeAlertListComponent {
  /** Alerts to show. */
  readonly alerts = input.required<readonly CostChangeAlert[]>();

  protected readonly isEmpty = computed(() => this.alerts().length === 0);
  protected readonly productsPath = adminProductsPath;

  protected productQueryParams(alert: CostChangeAlert): Record<string, string> {
    return { [productSearchParam]: alert.name };
  }

  protected changeText(alert: CostChangeAlert): string {
    return formatPercentChange(alert.changePercent);
  }

  protected changeClass(alert: CostChangeAlert): string {
    return alert.changePercent > 0 ? 'font-semibold text-danger' : 'font-semibold text-success';
  }
}
