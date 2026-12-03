import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder of the "Alertas" section until it is built. */
@Component({
  selector: 'app-alerts-page',
  template: `
    <h1 class="font-display text-title">Alertas</h1>
    <p class="mt-2 text-body text-muted">Esta sección todavía no está lista.</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertsPage {}
