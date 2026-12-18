import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSync } from '../../../../../core/api/api-models';
import { adminSyncPath } from '../../../../../core/navigation/admin-links';
import { BadgeComponent, BadgeTone } from '../../../../../shared/ui/badge/badge.component';
import { currentSyncLabel, dashboardLabels } from '../../data-access/dashboard-labels';

/** How the latest update ended, as Actualizaciones names and colors it. */
export interface LatestRunLine {
  /** Name of how it ended. */
  readonly label: string;
  /** Color of that name. */
  readonly tone: BadgeTone;
  /** When it started. */
  readonly moment: string;
}

/** The closing line of the summary: the update running now, or how the last one ended; and when the next one runs. */
@Component({
  selector: 'app-latest-sync-line',
  imports: [BadgeComponent, RouterLink],
  templateUrl: './latest-sync-line.component.html',
  host: { class: 'flex flex-col gap-2 text-small' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LatestSyncLineComponent {
  /** The update queued or running, or null. */
  readonly currentSync = input<CurrentSync | null>(null);
  /** Progress of the running update, in whole percent. */
  readonly currentPercent = input(0);
  /** How the latest update ended, or null when there is none. */
  readonly latestRun = input<LatestRunLine | null>(null);
  /** When the next daily update runs, or null while it is off. */
  readonly nextRunText = input<string | null>(null);

  protected readonly labels = dashboardLabels;
  protected readonly syncPath = adminSyncPath;

  protected currentText(current: CurrentSync): string {
    return currentSyncLabel(current.status === 'Queued', this.currentPercent());
  }
}
