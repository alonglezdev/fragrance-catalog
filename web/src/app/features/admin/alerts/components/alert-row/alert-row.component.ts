import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { PricePipe } from '../../../../../shared/util/price.pipe';
import { AlertRow } from '../../data-access/alert-row';
import { alertsLabels } from '../../data-access/alerts-labels';

/** One alert: the perfume, its cost, the price and profit it has now, what sets them and where to fix them. */
@Component({
  selector: 'app-alert-row',
  imports: [ButtonComponent, PricePipe, ProductNameComponent, RouterLink],
  templateUrl: './alert-row.component.html',
  host: { class: 'flex flex-col gap-3 p-4' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertRowComponent {
  /** Alert to show. */
  readonly row = input.required<AlertRow>();
  /** Whether the alert is being marked as reviewed. */
  readonly isReviewing = input(false);
  /** The administrator marked the alert as reviewed. */
  readonly reviewed = output<AlertRow>();

  protected readonly labels = alertsLabels;
  protected readonly isCostChange = computed(() => this.row().previousCost !== null);
}
