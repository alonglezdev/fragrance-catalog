import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { ButtonComponent } from '../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../shared/ui/skeleton/skeleton.component';
import { otherInitial } from '../data-access/brand-index';
import { ContactInvitationComponent } from '../components/contact-invitation/contact-invitation.component';
import { BrandsStore } from '../data-access/brands.store';
import { catalogPageTexts, homeTexts, loadErrorHint } from '../data-access/catalog-labels';
import { listingParamNames } from '../data-access/listing-filters';

const brandPlaceholderCount = 24;

/** Page with every brand that has visible perfumes, from A to Z; each opens the listing of that brand. */
@Component({
  selector: 'app-brands-page',
  imports: [
    RouterLink,
    ButtonComponent,
    EmptyStateComponent,
    SkeletonComponent,
    ContactInvitationComponent,
  ],
  templateUrl: './brands-page.component.html',
  providers: [BrandsStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandsPage {
  protected readonly store = inject(BrandsStore);
  private readonly seo = inject(SeoService);
  protected readonly storeInfo = inject(StoreInfoStore);

  protected readonly title = catalogPageTexts.brandsTitle;
  protected readonly texts = homeTexts;
  protected readonly errorHint = computed(() => loadErrorHint(this.store.isOffline()));
  protected readonly placeholders = Array.from(
    { length: brandPlaceholderCount },
    (_, index) => index,
  );

  constructor() {
    effect(() =>
      this.seo.setPage({
        title: catalogPageTexts.brandsTitle,
        storeName: this.storeInfo.storeName(),
        description: catalogPageTexts.brandsDescription,
        canonicalPath: '/marcas',
      }),
    );
  }

  protected groupHeadingId(initial: string): string {
    return `brands-${initial === otherInitial ? 'other' : initial.toLocaleLowerCase('es-MX')}`;
  }

  protected letterLabel(initial: string): string | null {
    return initial === otherInitial ? homeTexts.otherInitialLabel : null;
  }

  protected brandQueryParams(slug: string): Record<string, string> {
    return { [listingParamNames.brand]: slug };
  }
}
