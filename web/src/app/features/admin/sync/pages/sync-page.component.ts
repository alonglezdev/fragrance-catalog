import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { adminSettingsPath } from '../../../../core/navigation/admin-links';
import { turnOnDailySyncLabel } from '../../../../core/sync-schedule/sync-schedule-notice';
import { NoticeComponent } from '../../../../shared/ui/notice/notice.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../../shared/ui/pagination/pagination.component';
import { SectionHeaderComponent } from '../../../../shared/ui/section-header/section-header.component';
import { TextActionDirective } from '../../../../shared/ui/text-action/text-action.directive';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { SyncProgressComponent } from '../components/sync-progress/sync-progress.component';
import { SyncRunListComponent } from '../components/sync-run-list/sync-run-list.component';
import { SyncStore } from '../data-access/sync.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

/** Sync of the catalog: whether it runs every day, start one by hand, follow its progress, and browse the history. */
@Component({
  selector: 'app-sync-page',
  imports: [
    PageHeaderComponent,
    RouterLink,
    NoticeComponent,
    ButtonComponent,
    EmptyStateComponent,
    PaginationComponent,
    SectionHeaderComponent,
    SkeletonComponent,
    TextActionDirective,
    SyncProgressComponent,
    SyncRunListComponent,
  ],
  providers: [SyncStore],
  templateUrl: './sync-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncPage {
  protected readonly store = inject(SyncStore);
  protected readonly settingsPath = adminSettingsPath;
  protected readonly turnOnLabel = turnOnDailySyncLabel;
}
