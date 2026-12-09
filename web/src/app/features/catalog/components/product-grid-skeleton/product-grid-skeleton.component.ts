import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { ProductGridPlacement, productGridClasses } from '../../data-access/product-grid';

/**
 * Placeholders with the columns and the shape of product cards while a list loads: full-width photo, brand, a name of
 * two lines, gender and size, and price, each as tall as its text, so the cards take their place without a jump.
 */
@Component({
  selector: 'app-product-grid-skeleton',
  imports: [SkeletonComponent],
  templateUrl: './product-grid-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductGridSkeletonComponent {
  /** Where the grid of perfumes it stands for is shown, so it has the same columns. */
  readonly placement = input.required<ProductGridPlacement>();
  /** How many cards to imitate. */
  readonly count = input(8);

  protected readonly gridClasses = computed(() => productGridClasses[this.placement()]);
  protected readonly placeholders = computed(() =>
    Array.from({ length: this.count() }, (_, index) => index),
  );
}
