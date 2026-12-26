import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSync } from '../../../../../core/api/api-models';
import { adminSyncPath } from '../../../../../core/navigation/admin-links';
import { TextActionDirective } from '../../../../../shared/ui/text-action/text-action.directive';
import { currentSyncLabel, dashboardLabels } from '../../data-access/dashboard-labels';

/** The closing line of the summary: the update running now, when the last one ran and when the next one will. */
@Component({
  selector: 'app-latest-sync-line',
  imports: [RouterLink, TextActionDirective],
  templateUrl: './latest-sync-line.component.html',
  host: { class: 'flex flex-col gap-2 text-small' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LatestSyncLineComponent {
  /** The update queued or running, or null. */
  readonly currentSync = input<CurrentSync | null>(null);
  /** Progress of the running update, in whole percent. */
  readonly currentPercent = input(0);
  /** Whether any update has run. */
  readonly hasRuns = input(true);
  /** When the latest update ran, or null when the summary already tells it as a pending item. */
  readonly latestRunText = input<string | null>(null);
  /** When the next daily update runs, or null while it is off. */
  readonly nextRunText = input<string | null>(null);

  protected readonly labels = dashboardLabels;
  protected readonly syncPath = adminSyncPath;

  protected currentText(current: CurrentSync): string {
    return currentSyncLabel(current.status === 'Queued', this.currentPercent());
  }
}
