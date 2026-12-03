import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SyncRun } from '../../../../../core/api/api-models';
import { adminSyncPath } from '../../../../../core/navigation/admin-links';
import { BadgeComponent, BadgeTone } from '../../../../../shared/ui/badge/badge.component';
import { formatSyncDate, syncStatusLabels, syncTriggerLabels } from '../../data-access/sync-labels';

/** Past syncs with their outcome and counts, each linked to its detail. */
@Component({
  selector: 'app-sync-run-list',
  imports: [RouterLink, BadgeComponent],
  templateUrl: './sync-run-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncRunListComponent {
  /** Runs to show, most recent first. */
  readonly runs = input.required<readonly SyncRun[]>();

  protected readonly isEmpty = computed(() => this.runs().length === 0);

  protected runLink(run: SyncRun): string[] {
    return [adminSyncPath, run.id];
  }

  protected dateText(run: SyncRun): string {
    return formatSyncDate(run.startedAt);
  }

  protected statusLabel(run: SyncRun): string {
    return syncStatusLabels[run.status].label;
  }

  protected statusTone(run: SyncRun): BadgeTone {
    return syncStatusLabels[run.status].tone;
  }

  protected triggerLabel(run: SyncRun): string {
    return syncTriggerLabels[run.trigger];
  }

  protected summary(run: SyncRun): string {
    return `${run.createdCount} nuevos · ${run.priceChangedCount} con otro costo · ${run.discontinuedCount} descontinuados · ${run.errorCount} errores`;
  }
}
