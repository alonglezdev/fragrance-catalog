import { isPriorityCard as isCardOnFirstScreen } from '../data-access/card-priority';
import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/ui/skeleton/skeleton.component';
import { ProductCardComponent } from '../components/product-card/product-card.component';
import { ProductGridSkeletonComponent } from '../components/product-grid-skeleton/product-grid-skeleton.component';
import { genderFilters, genderLabels } from '../data-access/catalog-labels';
import { genderUrlValue, listingParamNames } from '../data-access/listing-filters';
import { HomeStore } from '../data-access/home.store';

const featuredPlaceholderCount = 4;
const brandPlaceholderCount = 12;
const homeDescription =
  'Perfumes para dama, caballero y unisex de las mejores marcas, con precios claros.';

/** Home page: shortcuts by gender, featured perfumes and brands. */
@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    ButtonComponent,
    EmptyStateComponent,
    SkeletonComponent,
    ProductCardComponent,
    ProductGridSkeletonComponent,
  ],
  templateUrl: './home-page.component.html',
  providers: [HomeStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly store = inject(HomeStore);
  protected readonly storeInfo = inject(StoreInfoStore);
  private readonly seo = inject(SeoService);

  protected readonly featuredPlaceholderCount = featuredPlaceholderCount;
  protected readonly brandPlaceholders = Array.from(
    { length: brandPlaceholderCount },
    (_, index) => index,
  );
  protected readonly genderShortcuts = genderFilters.map((gender) => ({
    label: genderLabels[gender],
    queryParams: { [listingParamNames.gender]: genderUrlValue(gender) },
  }));
  protected readonly heroTitle = computed(() => this.storeInfo.storeName() || 'Perfumes');
  protected readonly heroText = computed(() =>
    this.storeInfo.hasWhatsApp()
      ? 'Encuentra tu próximo perfume y pídelo por WhatsApp en un mensaje.'
      : 'Encuentra tu próximo perfume entre cientos de fragancias.',
  );

  constructor() {
    effect(() =>
      this.seo.setPage({
        title: 'Perfumes para dama, caballero y unisex',
        storeName: this.storeInfo.storeName(),
        description: homeDescription,
        canonicalPath: '/',
      }),
    );
  }

  protected brandQueryParams(slug: string): Record<string, string> {
    return { [listingParamNames.brand]: slug };
  }

  protected isPriorityCard(index: number): boolean {
    return isCardOnFirstScreen(index);
  }
}
