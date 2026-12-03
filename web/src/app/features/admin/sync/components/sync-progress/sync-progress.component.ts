import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CurrentSync } from '../../../../../core/api/api-models';
import { describeRemainingTime, syncStageLabels } from '../../data-access/sync-labels';

const fullPercent = 100;

/** Progress of the sync queued or running: step, bar, pages handled, errors and time left. */
@Component({
  selector: 'app-sync-progress',
  templateUrl: './sync-progress.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncProgressComponent {
  /** The sync in progress. */
  readonly sync = input.required<CurrentSync>();

  protected readonly isQueued = computed(() => this.sync().status === 'Queued');
  protected readonly stageLabel = computed(() => {
    const stage = this.sync().stage;
    return stage ? syncStageLabels[stage] : 'Empezando';
  });
  protected readonly percent = computed(() =>
    Math.min(Math.round(this.sync().percentComplete ?? 0), fullPercent),
  );
  protected readonly countText = computed(() => {
    const { processedProductCount, totalProductCount } = this.sync();
    if (processedProductCount === null || totalProductCount === null) {
      return null;
    }
    return `${processedProductCount.toLocaleString('es-MX')} de ${totalProductCount.toLocaleString('es-MX')} productos`;
  });
  protected readonly errorText = computed(() => {
    const errorCount = this.sync().errorCount ?? 0;
    return errorCount === 1 ? '1 error' : `${errorCount.toLocaleString('es-MX')} errores`;
  });
  protected readonly remainingText = computed(() => {
    const seconds = this.sync().estimatedRemainingSeconds;
    return seconds === null ? null : `Faltan ${describeRemainingTime(seconds)}.`;
  });
}
