import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder of the "Sincronización" section until it is built. */
@Component({
  selector: 'app-sync-page',
  template: `
    <h1 class="font-display text-title">Sincronización</h1>
    <p class="mt-2 text-body text-muted">Esta sección todavía no está lista.</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SyncPage {}
