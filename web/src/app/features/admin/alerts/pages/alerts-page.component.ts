import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { CostChangeAlertListComponent } from '../components/cost-change-alert-list/cost-change-alert-list.component';
import { LowProfitAlertListComponent } from '../components/low-profit-alert-list/low-profit-alert-list.component';
import { AlertsStore } from '../data-access/alerts.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

/** Pricing alerts: low profit and big cost changes, each product linked to the product list. */
@Component({
  selector: 'app-alerts-page',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    CostChangeAlertListComponent,
    EmptyStateComponent,
    LowProfitAlertListComponent,
    SkeletonComponent,
  ],
  providers: [AlertsStore],
  templateUrl: './alerts-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertsPage {
  protected readonly store = inject(AlertsStore);
}
