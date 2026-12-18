import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  adminAlertsPath,
  adminSettingsPath,
  adminSyncPath,
} from '../../../../core/navigation/admin-links';
import { turnOnDailySyncLabel } from '../../../../core/sync-schedule/sync-schedule-notice';
import { NoticeComponent } from '../../../../shared/ui/notice/notice.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { alertSummaryLabel, currentSyncLabel } from '../data-access/dashboard-labels';
import { DashboardStore } from '../data-access/dashboard.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

/** Summary of the panel: state of the sync, whether it still runs every day, and number of alerts, with links to each section. */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    PageHeaderComponent,
    RouterLink,
    ButtonComponent,
    CardComponent,
    NoticeComponent,
    SkeletonComponent,
  ],
  providers: [DashboardStore],
  templateUrl: './dashboard-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  protected readonly store = inject(DashboardStore);
  protected readonly alertsPath = adminAlertsPath;
  protected readonly syncPath = adminSyncPath;
  protected readonly settingsPath = adminSettingsPath;
  protected readonly turnOnLabel = turnOnDailySyncLabel;

  protected readonly currentSyncText = computed(() => {
    const current = this.store.currentSync();
    if (!current) {
      return '';
    }
    return currentSyncLabel(current.status === 'Queued', this.store.currentPercent());
  });

  protected readonly alertSummary = computed(() => {
    const count = this.store.alertCount();
    if (count === null) {
      return '';
    }
    return alertSummaryLabel(count);
  });
}
