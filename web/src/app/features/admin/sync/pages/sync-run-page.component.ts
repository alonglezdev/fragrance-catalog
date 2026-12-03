import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { adminSyncPath } from '../../../../core/navigation/admin-links';
import { BadgeComponent } from '../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { SyncRunStore } from '../data-access/sync-run.store';

/** One sync of the history: its outcome, counts and the reason of each failure. */
@Component({
  selector: 'app-sync-run-page',
  imports: [
    RouterLink,
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    EmptyStateComponent,
    SkeletonComponent,
  ],
  providers: [SyncRunStore],
  templateUrl: './sync-run-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncRunPage {
  protected readonly store = inject(SyncRunStore);
  protected readonly syncPath = adminSyncPath;
}
