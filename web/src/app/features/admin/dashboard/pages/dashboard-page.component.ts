import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { AttentionCardComponent } from '../components/attention-card/attention-card.component';
import { LatestSyncLineComponent } from '../components/latest-sync-line/latest-sync-line.component';
import { dashboardLabels } from '../data-access/dashboard-labels';
import { DashboardStore } from '../data-access/dashboard.store';

/**
 * Summary of the panel as a to-do list: what needs attention today, most urgent first, each with the action that deals
 * with it; a calm "all in order" when nothing does; and always how the updates are going.
 */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    AttentionCardComponent,
    ButtonComponent,
    EmptyStateComponent,
    LatestSyncLineComponent,
    PageHeaderComponent,
    SkeletonComponent,
  ],
  providers: [DashboardStore],
  templateUrl: './dashboard-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  protected readonly store = inject(DashboardStore);
  protected readonly labels = dashboardLabels;
}
