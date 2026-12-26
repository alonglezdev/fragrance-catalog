import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogProductDetail } from '../../../../core/api/api-models';
import { BadgeComponent } from '../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { InViewDirective } from '../../../../shared/ui/in-view/in-view.directive';
import { FactColumnsComponent } from '../../../../shared/ui/fact-columns/fact-columns.component';
import { PricePipe } from '../../../../shared/util/price.pipe';
import { perfumeFacts, perfumePageTexts, storePromises } from '../../data-access/catalog-labels';
import { listingParamNames } from '../../data-access/listing-filters';
import { FragranceNotesComponent } from '../fragrance-notes/fragrance-notes.component';
import { ProductGalleryComponent } from '../product-gallery/product-gallery.component';

const longTitleLength = 60;

/**
 * Everything about one perfume, in the order a customer decides: photo, name, price and "Lo quiero", with what the
 * store promises right under it; then the pieces of a gift set, how it smells and its description. From tablets up the
 * photo stays in place while the text scrolls.
 */
@Component({
  selector: 'app-product-details',
  imports: [
    FactColumnsComponent,
    RouterLink,
    BadgeComponent,
    ButtonComponent,
    InViewDirective,
    PricePipe,
    FragranceNotesComponent,
    ProductGalleryComponent,
  ],
  templateUrl: './product-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailsComponent {
  /** The perfume to show. */
  readonly product = input.required<CatalogProductDetail>();
  /** Emits whether the "Lo quiero" button of the page is on screen, so the page can offer it in a fixed bar. */
  readonly buyButtonInView = output<boolean>();

  protected readonly texts = perfumePageTexts;
  protected readonly promises = storePromises;
  protected readonly brandQueryParams = computed(() => ({
    [listingParamNames.brand]: this.product().brandSlug,
  }));
  protected readonly facts = computed(() => perfumeFacts(this.product()));
  protected readonly titleClasses = computed(() =>
    this.product().displayName.length > longTitleLength ? 'text-subtitle' : 'text-title',
  );
  protected readonly pieces = computed(() =>
    this.product().isGiftSet ? this.product().pieces : [],
  );
  protected readonly hasNotes = computed(() => {
    const product = this.product();
    return (
      Boolean(product.family) ||
      product.topNotes.length > 0 ||
      product.heartNotes.length > 0 ||
      product.baseNotes.length > 0
    );
  });
  protected readonly paragraphs = computed(() =>
    this.product()
      .description.split('\n')
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
  );
}
