import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogProductDetail } from '../../../../core/api/api-models';
import { BadgeComponent } from '../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { PricePipe } from '../../../../shared/util/price.pipe';
import { genderLabels, sizeLabel } from '../../data-access/catalog-labels';
import { listingParamNames } from '../../data-access/listing-filters';
import { ProductGalleryComponent } from '../product-gallery/product-gallery.component';

/** Everything about one perfume, with the "Lo quiero" button that opens WhatsApp when the store has a number. */
@Component({
  selector: 'app-product-details',
  imports: [RouterLink, BadgeComponent, ButtonComponent, PricePipe, ProductGalleryComponent],
  templateUrl: './product-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailsComponent {
  /** The perfume to show. */
  readonly product = input.required<CatalogProductDetail>();

  protected readonly brandQueryParams = computed(() => ({
    [listingParamNames.brand]: this.product().brandSlug,
  }));
  protected readonly details = computed(() =>
    [genderLabels[this.product().gender], sizeLabel(this.product().sizeMl)]
      .filter(Boolean)
      .join(' · '),
  );
}
