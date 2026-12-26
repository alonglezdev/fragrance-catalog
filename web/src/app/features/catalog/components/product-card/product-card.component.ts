import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogProduct } from '../../../../core/api/api-models';
import { BadgeComponent } from '../../../../shared/ui/badge/badge.component';
import { FactColumnsComponent } from '../../../../shared/ui/fact-columns/fact-columns.component';
import { PricePipe } from '../../../../shared/util/price.pipe';
import { perfumeFacts } from '../../data-access/catalog-labels';
import { PhotoPlaceholderComponent } from '../photo-placeholder/photo-placeholder.component';

/** How a card lays out its photo and its text: stacked for grids and sliding rows, side by side for short rows. */
export type ProductCardOrientation = 'vertical' | 'horizontal';

const orientationClasses: Readonly<
  Record<
    ProductCardOrientation,
    { root: string; photo: string; details: string; price: string; sizes: string }
  >
> = {
  vertical: {
    root: 'flex-col',
    photo: '',
    details: 'p-3',
    price: 'mt-auto',
    sizes: '(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw',
  },
  horizontal: {
    root: 'flex-row',
    photo: 'w-2/5 shrink-0 self-start',
    details: 'min-w-0 justify-center p-4 md:p-6',
    price: 'mt-2',
    sizes: '(min-width: 768px) 20vw, 40vw',
  },
};

/**
 * Card of a perfume in a list: photo, brand, name, who it is for, its size (or its pieces, for a gift set) and price. A store offer adds a small "Oferta"
 * label on the top left corner of the photo, where it is seen first and never splits the price row on a phone, and the
 * price before the offer, struck through, next to the price. The whole card opens the perfume.
 */
@Component({
  selector: 'app-product-card',
  imports: [
    FactColumnsComponent,
    NgOptimizedImage,
    RouterLink,
    BadgeComponent,
    PricePipe,
    PhotoPlaceholderComponent,
  ],
  templateUrl: './product-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent {
  /** The perfume to show. */
  readonly product = input.required<CatalogProduct>();
  /** Loads the photo first, for the cards visible as soon as the page opens. */
  readonly isPriority = input(false);
  /** Photo above the text, or beside it in a short row where the card spans the width. */
  readonly orientation = input<ProductCardOrientation>('vertical');

  private readonly hasPhotoFailed = linkedSignal({
    source: () => this.product().mainImageUrl,
    computation: () => false,
  });

  protected readonly layout = computed(() => orientationClasses[this.orientation()]);
  protected readonly link = computed(() => ['/perfumes', this.product().slug]);
  protected readonly facts = computed(() => perfumeFacts(this.product()));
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
