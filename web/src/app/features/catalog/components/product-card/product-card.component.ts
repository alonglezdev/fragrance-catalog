import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogProduct } from '../../../../core/api/api-models';
import { BadgeComponent } from '../../../../shared/ui/badge/badge.component';
import { PricePipe } from '../../../../shared/util/price.pipe';
import { perfumeFactsLabel } from '../../data-access/catalog-labels';
import { PhotoPlaceholderComponent } from '../photo-placeholder/photo-placeholder.component';

/**
 * Card of a perfume in a list: photo, brand, name, who it is for, its size (or its pieces, for a gift set) and price. A store offer adds a small "Oferta"
 * label on the top left corner of the photo, where it is seen first and never splits the price row on a phone, and the
 * price before the offer, struck through, next to the price. The whole card opens the perfume.
 */
@Component({
  selector: 'app-product-card',
  imports: [NgOptimizedImage, RouterLink, BadgeComponent, PricePipe, PhotoPlaceholderComponent],
  templateUrl: './product-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent {
  /** The perfume to show. */
  readonly product = input.required<CatalogProduct>();
  /** Loads the photo first, for the cards visible as soon as the page opens. */
  readonly isPriority = input(false);

  private readonly hasPhotoFailed = linkedSignal({
    source: () => this.product().mainImageUrl,
    computation: () => false,
  });

  protected readonly link = computed(() => ['/perfumes', this.product().slug]);
  protected readonly facts = computed(() => perfumeFactsLabel(this.product()));
  protected readonly photoUrl = computed(() =>
    this.hasPhotoFailed() ? null : this.product().mainImageUrl,
  );
  protected readonly priceBeforeOffer = computed(() =>
    this.product().isOnSale ? this.product().compareAtPrice : null,
  );
  protected readonly isOnOffer = computed(() => this.priceBeforeOffer() !== null);

  protected showPhotoFallback(): void {
    this.hasPhotoFailed.set(true);
  }
}
