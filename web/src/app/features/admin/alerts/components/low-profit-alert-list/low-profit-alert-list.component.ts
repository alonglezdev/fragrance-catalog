import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LowProfitAlert } from '../../../../../core/api/api-models';
import { adminProductsPath, productSearchParam } from '../../../../../core/navigation/admin-links';
import { PricePipe } from '../../../../../shared/util/price.pipe';

/** Products earning less than the minimum, each with its cost, price and profit and a link to it in the product list. */
@Component({
  selector: 'app-low-profit-alert-list',
  imports: [RouterLink, PricePipe],
  templateUrl: './low-profit-alert-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LowProfitAlertListComponent {
  /** Alerts to show. */
  readonly alerts = input.required<readonly LowProfitAlert[]>();

  protected readonly isEmpty = computed(() => this.alerts().length === 0);
  protected readonly productsPath = adminProductsPath;

  protected productQueryParams(alert: LowProfitAlert): Record<string, string> {
    return { [productSearchParam]: alert.name };
  }
}
