import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { adminAlertsPath, adminSyncPath } from '../../../../core/navigation/admin-links';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { DashboardStore } from '../data-access/dashboard.store';

/** Summary of the panel: state of the sync and number of alerts, with links to each section. */
@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, ButtonComponent, CardComponent, SkeletonComponent],
  providers: [DashboardStore],
  templateUrl: './dashboard-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  protected readonly store = inject(DashboardStore);
  protected readonly alertsPath = adminAlertsPath;
  protected readonly syncPath = adminSyncPath;

  protected readonly currentSyncText = computed(() => {
    const current = this.store.currentSync();
    if (!current) {
      return '';
    }
    return current.status === 'Queued'
      ? 'Hay una actualización en cola.'
      : `Actualizando: ${this.store.currentPercent()} %`;
  });

  protected readonly alertSummary = computed(() => {
    const count = this.store.alertCount();
    if (count === null) {
      return '';
    }
    if (count === 0) {
      return 'No hay alertas.';
    }
    return count === 1 ? '1 perfume necesita atención.' : `${count} perfumes necesitan atención.`;
  });
}
