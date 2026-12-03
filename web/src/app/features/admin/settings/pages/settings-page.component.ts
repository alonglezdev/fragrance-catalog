import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder of the "Ajustes" section until it is built. */
@Component({
  selector: 'app-settings-page',
  template: `
    <h1 class="font-display text-title">Ajustes</h1>
    <p class="mt-2 text-body text-muted">Esta sección todavía no está lista.</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {}
