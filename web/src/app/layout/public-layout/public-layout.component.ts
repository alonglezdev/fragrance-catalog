import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { isActive, IsActiveMatchOptions, Router, RouterLink, RouterOutlet } from '@angular/router';
import { StoreInfoStore } from '../../core/store-info/store-info.store';
import { catalogListingPath, catalogSearchParam } from '../../core/navigation/catalog-links';

const listingPage: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

/**
 * Shell of the public catalog: header with the store name and a search box, the page, and the footer. The listing has
 * its own search, so the box of the header hides there.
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
  private readonly router = inject(Router);

  protected readonly searchText = signal('');
  protected readonly isOnListing = isActive(catalogListingPath, this.router, listingPage);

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
