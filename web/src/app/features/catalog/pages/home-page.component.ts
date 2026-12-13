import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/ui/skeleton/skeleton.component';
import { ContactInvitationComponent } from '../components/contact-invitation/contact-invitation.component';
import {
  ProductShelfComponent,
  ShelfLink,
} from '../components/product-shelf/product-shelf.component';
import {
  allPerfumesLabel,
  catalogPageTexts,
  genderFilters,
  genderLabels,
  homeFacts,
  homeTexts,
  loadErrorHint,
  perfumeCountLabel,
} from '../data-access/catalog-labels';
import { HomeShelf, HomeStore } from '../data-access/home.store';
import {
  emptyListingFilters,
  genderUrlValue,
  listingParamNames,
  queryParamsFromFilters,
} from '../data-access/listing-filters';

const offersListing = queryParamsFromFilters({ ...emptyListingFilters, isOnSaleOnly: true });
const mostExpensiveFirstListing = queryParamsFromFilters({
  ...emptyListingFilters,
  sort: 'PriceDescending',
});
const brandPlaceholderCount = 12;

/**
 * Home page: a short strip with shortcuts by gender, then perfumes from the first screen. Offers, the perfumes the owner
 * features and the discovery row come first, then the popular brands and an invitation to write on WhatsApp.
 */
@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    ButtonComponent,
    EmptyStateComponent,
    SkeletonComponent,
    ProductShelfComponent,
    ContactInvitationComponent,
  ],
  templateUrl: './home-page.component.html',
  providers: [HomeStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly store = inject(HomeStore);
  protected readonly storeInfo = inject(StoreInfoStore);
  private readonly seo = inject(SeoService);

  protected readonly texts = homeTexts;
  protected readonly facts = homeFacts.join(' · ');
  protected readonly discoveryErrorHint = computed(() =>
    loadErrorHint(this.store.isDiscoveryOffline()),
  );
  protected readonly brandsErrorHint = computed(() =>
    loadErrorHint(this.store.isPopularBrandsOffline()),
  );
  protected readonly brandPlaceholders = Array.from(
    { length: brandPlaceholderCount },
    (_, index) => index,
  );
  protected readonly genderShortcuts = genderFilters.map((gender) => ({
    label: genderLabels[gender],
    queryParams: { [listingParamNames.gender]: genderUrlValue(gender) },
  }));
  protected readonly offersLink = computed<ShelfLink | null>(() =>
    this.store.hasMoreOffers() ? { label: homeTexts.allOffers, queryParams: offersListing } : null,
  );
  protected readonly discoveryTitle = computed(() =>
    this.store.discoveryKind() === 'catalog' ? homeTexts.catalogTitle : homeTexts.newArrivalsTitle,
  );
  protected readonly discoveryLink = computed<ShelfLink | null>(() => {
    const catalogCount = this.store.catalogCount();
    if (catalogCount === 0) {
      return null;
    }
    const queryParams = this.store.discoveryKind() === 'catalog' ? mostExpensiveFirstListing : {};
    return { label: allPerfumesLabel(catalogCount), queryParams };
  });

  constructor() {
    effect(() =>
      this.seo.setPage({
        title: catalogPageTexts.homeTitle,
        storeName: this.storeInfo.storeName(),
        description: catalogPageTexts.homeDescription,
        canonicalPath: '/',
      }),
    );
  }

  protected isFirstShelf(shelf: HomeShelf): boolean {
    return this.store.firstShelf() === shelf;
  }

  protected brandQueryParams(slug: string): Record<string, string> {
    return { [listingParamNames.brand]: slug };
  }

  protected brandCountLabel(count: number): string {
    return perfumeCountLabel(count);
  }
}
