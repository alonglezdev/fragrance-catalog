import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogProductDetail } from '../../../core/api/api-models';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/ui/skeleton/skeleton.component';
import { NotFoundContentComponent } from '../components/not-found-content/not-found-content.component';
import { ProductDetailsComponent } from '../components/product-details/product-details.component';
import { catalogPageTexts, genderLabels, sizeLabel } from '../data-access/catalog-labels';
import { ProductDetailStore } from '../data-access/product-detail.store';

const fallbackDescription = (product: CatalogProductDetail): string =>
  [`${product.brandName} ${product.name}`, genderLabels[product.gender], sizeLabel(product.sizeMl)]
    .filter(Boolean)
    .join(' · ');

/** Page of one perfume. A slug that does not exist shows the not found page and answers 404, also on the server. */
@Component({
  selector: 'app-product-detail-page',
  imports: [
    RouterLink,
    ButtonComponent,
    EmptyStateComponent,
    SkeletonComponent,
    NotFoundContentComponent,
    ProductDetailsComponent,
  ],
  templateUrl: './product-detail-page.component.html',
  providers: [ProductDetailStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailPage {
  protected readonly store = inject(ProductDetailStore);
  private readonly storeInfo = inject(StoreInfoStore);
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => this.describePage());
  }

  private describePage(): void {
    const storeName = this.storeInfo.storeName();
    if (this.store.isNotFound()) {
      this.seo.markAsNotFound();
      this.seo.setPage({
        title: catalogPageTexts.notFoundTitle,
        storeName,
        description: catalogPageTexts.productNotFoundDescription,
        canonicalPath: '/perfumes',
        isHidden: true,
      });
      return;
    }
    const product = this.store.product();
    if (!product) {
      return;
    }
    this.seo.setPage({
      title: `${product.brandName} ${product.name}`,
      storeName,
      description: product.description || fallbackDescription(product),
      canonicalPath: `/perfumes/${product.slug}`,
      imageUrl: product.imageUrls[0] ?? null,
      type: 'product',
    });
  }
}
