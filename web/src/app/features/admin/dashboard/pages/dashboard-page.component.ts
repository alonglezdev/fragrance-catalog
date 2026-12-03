import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder of the admin summary until the panel is built. */
@Component({
  selector: 'app-dashboard-page',
  template: '<h1 class="p-6 font-display text-3xl">Panel de administración</h1>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {}
