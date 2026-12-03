import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder of the "Productos" section until it is built. */
@Component({
  selector: 'app-products-page',
  template: `
    <h1 class="font-display text-title">Productos</h1>
    <p class="mt-2 text-body text-muted">Esta sección todavía no está lista.</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {}
