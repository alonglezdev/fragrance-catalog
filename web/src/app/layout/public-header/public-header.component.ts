import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  isActive,
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { catalogListingPath, catalogSearchParam } from '../../core/navigation/catalog-links';
import { StoreInfoStore } from '../../core/store-info/store-info.store';
import { SocialIconComponent } from '../../shared/ui/social-icon/social-icon.component';
import { catalogCategories, headerTexts } from '../public-layout/public-layout-labels';

const listingPage: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

const categoryListing: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'subset',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

/**
 * Header of the public catalog. The first row holds the store name, the search box on wide screens and the WhatsApp
 * chat; the second row lists the categories, marking the ones the listing shows. The listing has its own search, so
 * the box hides there; on the page of a perfume the box and the categories hide, so the photo, the price and
 * "Lo quiero" fit in the first screen of a phone. The header does not stick to the top: the listing already sticks its
 * own search and filters there.
 */
@Component({
  selector: 'app-public-header',
  imports: [RouterLink, RouterLinkActive, SocialIconComponent],
  templateUrl: './public-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHeaderComponent {
  protected readonly storeInfo = inject(StoreInfoStore);
  protected readonly texts = headerTexts;
  protected readonly homeLinkName = computed(() =>
    this.storeInfo.storeName() ? null : headerTexts.homeFallbackName,
  );
  protected readonly categories = catalogCategories;
  protected readonly listingPath = catalogListingPath;
  protected readonly categoryMatch = categoryListing;
  private readonly router = inject(Router);

  protected readonly searchText = signal('');
  private readonly isOnListing = isActive(catalogListingPath, this.router, listingPage);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Whether the customer is on the page of a perfume, where the header stays compact. */
  protected readonly isOnPerfume = computed(() =>
    this.currentUrl().startsWith(`${catalogListingPath}/`),
  );
  protected readonly isSearchHidden = computed(() => this.isOnListing() || this.isOnPerfume());

  protected typeSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }

  protected submitSearch(event: Event): void {
    event.preventDefault();
    const text = this.searchText().trim();
    this.searchText.set('');
    void this.router.navigate([catalogListingPath], {
      queryParams: text ? { [catalogSearchParam]: text } : {},
    });
  }
}
