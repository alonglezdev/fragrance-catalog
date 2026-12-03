import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { StoreInfoStore } from '../../core/store-info/store-info.store';
import { catalogListingPath, catalogSearchParam } from '../../core/navigation/catalog-links';

/** Shell of the public catalog: header with the store name and a search box, the page, and the footer. */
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

  protected typeSearch(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }

  protected submitSearch(event: Event): void {
    event.preventDefault();
    const text = this.searchText().trim();
    void this.router.navigate([catalogListingPath], {
      queryParams: text ? { [catalogSearchParam]: text } : {},
    });
  }
}
