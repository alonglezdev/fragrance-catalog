import {
  isPriorityCard as isCardOnFirstScreen,
  productGridClasses,
} from '../data-access/product-grid';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { TextFieldComponent } from '../../../shared/ui/text-field/text-field.component';
import {
  CatalogFiltersComponent,
  PriceRange,
} from '../components/catalog-filters/catalog-filters.component';
import { ProductCardComponent } from '../components/product-card/product-card.component';
import { ProductGridSkeletonComponent } from '../components/product-grid-skeleton/product-grid-skeleton.component';
import { CatalogStore } from '../data-access/catalog.store';
import { catalogPageTexts, perfumeCountLabel } from '../data-access/catalog-labels';

/** Listing of perfumes with search, filters, order and pages, all kept in the address bar. */
@Component({
  selector: 'app-product-list-page',
  imports: [
    ButtonComponent,
    EmptyStateComponent,
    PaginationComponent,
    TextFieldComponent,
    CatalogFiltersComponent,
    ProductCardComponent,
    ProductGridSkeletonComponent,
  ],
  templateUrl: './product-list-page.component.html',
  providers: [CatalogStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListPage {
  protected readonly store = inject(CatalogStore);
  protected readonly gridClasses = productGridClasses;
  private readonly storeInfo = inject(StoreInfoStore);
  private readonly seo = inject(SeoService);

  protected readonly searchText = linkedSignal(() => this.store.filters().search);
  protected readonly areFiltersOpen = signal(false);
  protected readonly showsCount = computed(
    () => !this.store.isLoading() && !this.store.errorMessage(),
  );
  protected readonly resultCount = computed(() => perfumeCountLabel(this.store.totalCount()));
  protected readonly filtersPanelClasses = computed(() =>
    this.areFiltersOpen() ? 'block lg:block' : 'hidden lg:block',
  );

  constructor() {
    effect(() =>
      this.seo.setPage({
        title: catalogPageTexts.listingTitle,
        storeName: this.storeInfo.storeName(),
        description: catalogPageTexts.listingDescription,
        canonicalPath: '/perfumes',
      }),
    );
  }

  protected typeSearch(text: string): void {
    this.searchText.set(text);
    this.store.search(text);
  }

  protected toggleFilters(): void {
    this.areFiltersOpen.update((isOpen) => !isOpen);
  }

  protected changePriceRange(range: PriceRange): void {
    this.store.setPriceRange(range.minPrice, range.maxPrice);
  }

  protected isPriorityCard(index: number): boolean {
    return isCardOnFirstScreen(index);
  }
}
