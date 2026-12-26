import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';
import { SectionHeaderComponent } from '../../../../shared/ui/section-header/section-header.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { TextActionDirective } from '../../../../shared/ui/text-action/text-action.directive';
import { AlertListComponent } from '../components/alert-list/alert-list.component';
import { alertsLabels } from '../data-access/alerts-labels';
import { AlertsStore } from '../data-access/alerts.store';

/** Pricing alerts: low profit and big cost changes, each with its new price, what sets it and where to fix it. */
@Component({
  selector: 'app-alerts-page',
  imports: [
    AlertListComponent,
    ButtonComponent,
    EmptyStateComponent,
    PageHeaderComponent,
    SectionHeaderComponent,
    SkeletonComponent,
    TextActionDirective,
  ],
  providers: [AlertsStore],
  templateUrl: './alerts-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertsPage {
  protected readonly store = inject(AlertsStore);
  protected readonly labels = alertsLabels;
  protected readonly canReviewAll = computed(
    () => !this.store.isLoading() && !this.store.errorMessage() && this.store.pendingCount() > 0,
  );
}
