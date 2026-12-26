import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SyncRun } from '../../../../../core/api/api-models';
import { adminSyncRunPath } from '../../../../../core/navigation/admin-links';
import { syncRunStatus } from '../../../../../core/sync-outcome/sync-run-outcome';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { RowArrowComponent } from '../../../../../shared/ui/row-arrow/row-arrow.component';
import { RowListDirective } from '../../../../../shared/ui/row-list/row-list.directive';
import {
  formatSyncDate,
  syncRunCounts,
  syncRunNotes,
  syncTriggerLabels,
} from '../../data-access/sync-labels';

/**
 * Past syncs, each linked to its detail: when it ran, what it changed and, only when it did not finish, how it ended.
 */
@Component({
  selector: 'app-sync-run-list',
  imports: [BadgeComponent, RouterLink, RowArrowComponent, RowListDirective],
  templateUrl: './sync-run-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncRunListComponent {
  /** Runs to show, most recent first. */
  readonly runs = input.required<readonly SyncRun[]>();

  protected readonly isEmpty = computed(() => this.runs().length === 0);
  protected readonly rows = computed(() =>
    this.runs().map((run) => ({
      id: run.id,
      link: adminSyncRunPath(run.id),
      date: formatSyncDate(run.startedAt),
      failure: run.status === 'Failed' ? syncRunStatus(run) : null,
      trigger: syncTriggerLabels[run.trigger],
      counts: run.status === 'Succeeded' ? syncRunCounts(run) : [],
      notes: syncRunNotes(run),
    })),
  );
}
