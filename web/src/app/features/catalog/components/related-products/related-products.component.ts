import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CatalogProduct } from '../../../../core/api/api-models';
import { perfumePageTexts } from '../../data-access/catalog-labels';
import { ProductCardComponent } from '../product-card/product-card.component';

/**
 * Perfumes to keep exploring from a perfume page, with the same cards as the listing: a row swiped sideways on a phone,
 * so it does not push the page down, and a grid from tablets up.
 */
@Component({
  selector: 'app-related-products',
  imports: [ProductCardComponent],
  templateUrl: './related-products.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RelatedProductsComponent {
  /** Perfumes to suggest, already in the order to show them. */
  readonly products = input.required<readonly CatalogProduct[]>();

  protected readonly title = perfumePageTexts.relatedTitle;
}
