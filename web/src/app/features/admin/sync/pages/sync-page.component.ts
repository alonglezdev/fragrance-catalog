import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../../shared/ui/pagination/pagination.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { SyncProgressComponent } from '../components/sync-progress/sync-progress.component';
import { SyncRunListComponent } from '../components/sync-run-list/sync-run-list.component';
import { SyncStore } from '../data-access/sync.store';

/** Sync of the catalog: start one by hand, follow its progress, and browse the history. */
@Component({
  selector: 'app-sync-page',
  imports: [
    ButtonComponent,
    CardComponent,
    EmptyStateComponent,
    PaginationComponent,
    SkeletonComponent,
    SyncProgressComponent,
    SyncRunListComponent,
  ],
  providers: [SyncStore],
  templateUrl: './sync-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncPage {
  protected readonly store = inject(SyncStore);
}
