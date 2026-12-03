import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogProduct } from '../../../../core/api/api-models';
import { BadgeComponent } from '../../../../shared/ui/badge/badge.component';
import { PricePipe } from '../../../../shared/util/price.pipe';
import { photoAlt, sizeLabel } from '../../data-access/catalog-labels';

/**
 * Card of a perfume in a list: photo, brand, name, size and price. A store offer adds the "Oferta" label and the price
 * before the offer, struck through. The whole card opens the perfume.
 */
@Component({
  selector: 'app-product-card',
  imports: [NgOptimizedImage, RouterLink, BadgeComponent, PricePipe],
  templateUrl: './product-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent {
  /** The perfume to show. */
  readonly product = input.required<CatalogProduct>();
  /** Loads the photo first, for the first card visible on the page. */
  readonly isPriority = input(false);

  protected readonly link = computed(() => ['/perfumes', this.product().slug]);
  protected readonly size = computed(() => sizeLabel(this.product().sizeMl));
  protected readonly alt = computed(() => photoAlt(this.product().brandName, this.product().name));
}
