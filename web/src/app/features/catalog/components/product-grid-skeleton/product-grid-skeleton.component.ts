import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';

/** Placeholders with the shape of product cards while a list loads. */
@Component({
  selector: 'app-product-grid-skeleton',
  imports: [SkeletonComponent],
  template: `
    <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5" aria-hidden="true">
      @for (placeholder of placeholders(); track placeholder) {
        <li class="flex flex-col gap-3 rounded-card bg-surface-raised p-3 shadow-card">
          <app-skeleton class="aspect-square w-full" />
          <app-skeleton class="h-3 w-1/2" />
          <app-skeleton class="h-4 w-4/5" />
          <app-skeleton class="h-5 w-1/3" />
        </li>
      }
    </ul>
    <p class="sr-only" role="status">Cargando perfumes</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductGridSkeletonComponent {
  /** How many cards to imitate. */
  readonly count = input(8);

  protected readonly placeholders = computed(() =>
    Array.from({ length: this.count() }, (_, index) => index),
  );
}
