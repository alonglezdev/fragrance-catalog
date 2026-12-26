import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { adminSyncPath } from '../../../../core/navigation/admin-links';
import { BadgeComponent } from '../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { ProductNameComponent } from '../../../../shared/ui/product-name/product-name.component';
import { RowListDirective } from '../../../../shared/ui/row-list/row-list.directive';
import { SectionHeaderComponent } from '../../../../shared/ui/section-header/section-header.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { syncRunErrorLabels } from '../data-access/sync-labels';
import { SyncRunStore } from '../data-access/sync-run.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

/** One sync of the history: its outcome, why it failed and what to do, its counts and the reason of each failure. */
@Component({
  selector: 'app-sync-run-page',
  imports: [
    PageHeaderComponent,
    RouterLink,
    BadgeComponent,
    ButtonComponent,
    EmptyStateComponent,
    ProductNameComponent,
    RowListDirective,
    SectionHeaderComponent,
    SkeletonComponent,
  ],
  providers: [SyncRunStore],
  templateUrl: './sync-run-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncRunPage {
  protected readonly store = inject(SyncRunStore);
  protected readonly syncPath = adminSyncPath;
  protected readonly labels = syncRunErrorLabels;
}
