import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Placeholder of the public home page until the catalog is built. */
@Component({
  selector: 'app-home-page',
  template: '<h1 class="p-6 font-display text-3xl">Catálogo</h1>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {}
