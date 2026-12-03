import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder of the "Reglas de precio" section until it is built. */
@Component({
  selector: 'app-pricing-page',
  template: `
    <h1 class="font-display text-title">Reglas de precio</h1>
    <p class="mt-2 text-body text-muted">Esta sección todavía no está lista.</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingPage {}
