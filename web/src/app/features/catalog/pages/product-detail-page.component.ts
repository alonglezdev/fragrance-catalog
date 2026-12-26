import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogProductDetail } from '../../../core/api/api-models';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { InViewDirective } from '../../../shared/ui/in-view/in-view.directive';
import { SkeletonComponent } from '../../../shared/ui/skeleton/skeleton.component';
import { BuyBarComponent } from '../components/buy-bar/buy-bar.component';
import { NotFoundContentComponent } from '../components/not-found-content/not-found-content.component';
import { ProductDetailsComponent } from '../components/product-details/product-details.component';
import { RelatedProductsComponent } from '../components/related-products/related-products.component';
import {
  catalogPageTexts,
  moreOfBrandLabel,
  perfumeFacts,
  perfumePageTexts,
  perfumePageTitle,
} from '../data-access/catalog-labels';
import { listingParamNames } from '../data-access/listing-filters';
import { ProductDetailStore } from '../data-access/product-detail.store';

const linkDescription = (product: CatalogProductDetail): string => {
  const fullName = perfumePageTitle(product.brandName, product.name);
  const details = product.description || perfumeFacts(product).join(', ');
  return details ? `${fullName}. ${details}` : fullName;
};

/**
 * Page of one perfume. A slug that does not exist shows the not found page and answers 404, also on the server. A
 * customer who saw the listing in this visit goes back to the last one she saw, with its filters, even after going
 * through related perfumes; the rest are offered every perfume. On a phone,
 * once "Lo quiero" scrolls away a fixed bar offers it again, until the end of the page, where it would cover the footer.
 */
@Component({
  selector: 'app-product-detail-page',
  imports: [
    RouterLink,
    ButtonComponent,
    EmptyStateComponent,
    InViewDirective,
    SkeletonComponent,
    BuyBarComponent,
    NotFoundContentComponent,
    ProductDetailsComponent,
    RelatedProductsComponent,
  ],
  templateUrl: './product-detail-page.component.html',
  providers: [ProductDetailStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailPage {
  protected readonly store = inject(ProductDetailStore);
  private readonly storeInfo = inject(StoreInfoStore);
  private readonly seo = inject(SeoService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  protected readonly texts = perfumePageTexts;
  protected readonly isBuyButtonInView = signal(true);
  protected readonly isPageEndInView = signal(false);
  protected readonly isBuyBarShown = computed(
    () => !this.isBuyButtonInView() && !this.isPageEndInView(),
  );

  constructor() {
    effect(() => this.describePage());
  }

  protected goBackToListing(event: MouseEvent, listingUrl: string): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    if (this.store.isListingPreviousPage()) {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl(listingUrl);
  }

  protected brandQueryParams(brandSlug: string): Record<string, string> {
    return { [listingParamNames.brand]: brandSlug };
  }

  protected moreOfBrand(brandName: string): string {
    return moreOfBrandLabel(brandName);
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
      title: perfumePageTitle(product.brandName, product.displayName),
      storeName,
      description: linkDescription(product),
      canonicalPath: `/perfumes/${product.slug}`,
      imageUrl: product.imageUrls[0] ?? null,
      type: 'product',
    });
  }
}
