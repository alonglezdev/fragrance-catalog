import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  isActive,
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { StoreInfoStore } from '../../core/store-info/store-info.store';
import { catalogListingPath, catalogSearchParam } from '../../core/navigation/catalog-links';
import { NavigationHistory } from '../../core/navigation/navigation-history';

const listingPage: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

const whatsAppLinkName = 'Escríbenos por WhatsApp (abre en otra pestaña)';
/**
 * Shell of the public catalog: header with the store name and a search box, the page, and the footer. The listing has
 * its own search, so the box of the header hides there; it also hides on the page of a perfume, where the header stays
 * compact so the photo, the price and "Lo quiero" fit in the first screen of a phone. It starts remembering the pages
 * the customer visits, so a perfume can take her back to the listing she came from.
 */
@Component({
  selector: 'app-public-layout',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './public-layout.component.html',
  host: { class: 'flex min-h-dvh flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLayoutComponent {
  protected readonly storeInfo = inject(StoreInfoStore);
  protected readonly whatsAppLinkName = whatsAppLinkName;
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
  private readonly isOnPerfume = computed(() =>
    this.currentUrl().startsWith(`${catalogListingPath}/`),
  );

  protected readonly isSearchHidden = computed(() => this.isOnListing() || this.isOnPerfume());

  constructor() {
    inject(NavigationHistory);
  }

  protected skipToContent(event: Event, content: HTMLElement): void {
    event.preventDefault();
    content.focus();
  }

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
