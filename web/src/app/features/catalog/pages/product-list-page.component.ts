import { NgTemplateOutlet } from '@angular/common';
import {
  cardKey,
  isPriorityCard as isCardOnFirstScreen,
  productGridClasses,
} from '../data-access/product-grid';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { catalogListingPath } from '../../../core/navigation/catalog-links';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../shared/ui/dialog/dialog.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { ActiveFiltersComponent } from '../components/active-filters/active-filters.component';
import { CatalogFiltersComponent } from '../components/catalog-filters/catalog-filters.component';
import { CatalogToolbarComponent } from '../components/catalog-toolbar/catalog-toolbar.component';
import { ProductCardComponent } from '../components/product-card/product-card.component';
import { ProductGridSkeletonComponent } from '../components/product-grid-skeleton/product-grid-skeleton.component';
import { ActiveFilter } from '../data-access/active-filters';
import { queryParamsFromFilters } from '../data-access/listing-filters';
import { CatalogStore } from '../data-access/catalog.store';
import {
  listingDescription,
  listingTitle,
  perfumeCountLabel,
  showResultsLabel,
} from '../data-access/catalog-labels';

/** Listing of perfumes with search, filters, order and pages, all kept in the address bar. */
@Component({
  selector: 'app-product-list-page',
  imports: [
    NgTemplateOutlet,
    ActiveFiltersComponent,
    ButtonComponent,
    DialogComponent,
    EmptyStateComponent,
    PaginationComponent,
    CatalogFiltersComponent,
    CatalogToolbarComponent,
    ProductCardComponent,
    ProductGridSkeletonComponent,
  ],
  templateUrl: './product-list-page.component.html',
  providers: [CatalogStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListPage {
  protected readonly store = inject(CatalogStore);
  protected readonly cardKey = cardKey;
  protected readonly gridClasses = productGridClasses;
  protected readonly storeInfo = inject(StoreInfoStore);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  protected readonly searchText = linkedSignal<string, string>({
    source: () => this.store.filters().search,
    computation: (search, typed) => (typed?.value.trim() === search ? typed.value : search),
  });
  protected readonly areFiltersOpen = signal(false);
  private readonly knownCount = computed(() =>
    this.store.isLoading() || this.store.errorMessage() ? null : this.store.totalCount(),
  );
  protected readonly resultCount = computed(() => {
    const count = this.knownCount();
    return count === null ? '' : perfumeCountLabel(count);
  });
  protected readonly showResults = computed(() => showResultsLabel(this.knownCount()));
  private readonly results = viewChild.required<ElementRef<HTMLElement>>('results');
  private readonly showButton = viewChild.required<ButtonComponent, ElementRef<HTMLElement>>(
    'showButton',
    { read: ElementRef },
  );

  constructor() {
    effect(() => {
      const filters = this.store.filters();
      const brandName = this.store.activeBrandName();
      this.seo.setPage({
        title: listingTitle(filters, brandName),
        storeName: this.storeInfo.storeName(),
        description: listingDescription(filters, brandName),
        canonicalPath: catalogListingPath,
        sharePath: this.router
          .createUrlTree([catalogListingPath], { queryParams: queryParamsFromFilters(filters) })
          .toString(),
      });
    });
  }

  protected typeSearch(text: string): void {
    this.searchText.set(text);
    this.store.search(text);
  }

  protected closeFilters(): void {
    this.areFiltersOpen.set(false);
  }

  protected removeFilter(filter: ActiveFilter): void {
    this.store.removeFilter(filter);
    this.focusResults();
  }

  protected clearFilters(): void {
    this.store.clearFilters();
    this.focusResults();
  }

  protected clearFiltersInPanel(): void {
    this.store.clearFilters();
    this.showButton().nativeElement.focus();
  }

  protected goToPage(page: number): void {
    this.store.goToPage(page);
    this.focusResults();
  }

  protected isPriorityCard(index: number): boolean {
    return isCardOnFirstScreen(index);
  }

  private focusResults(): void {
    this.results().nativeElement.focus({ preventScroll: true });
  }
}
