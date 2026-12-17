import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  catalogBrandsPath,
  catalogFilterParams,
  catalogListingPath,
} from '../../core/navigation/catalog-links';
import { PopularBrandsStore } from '../../core/popular-brands/popular-brands.store';
import { StoreInfoStore } from '../../core/store-info/store-info.store';
import {
  SocialIconComponent,
  SocialNetwork,
} from '../../shared/ui/social-icon/social-icon.component';
import {
  catalogCategories,
  copyrightLine,
  footerBrandCount,
  footerTexts,
  socialLinkName,
  whatsAppNumberLinkName,
} from '../public-layout/public-layout-labels';

interface SocialLink {
  readonly network: SocialNetwork;
  readonly url: string;
  readonly name: string;
}

const networkNames: Readonly<Record<SocialNetwork, string>> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  whatsapp: 'WhatsApp',
};

/**
 * Footer of the public catalog: the store with its social links, the categories, the popular brands and how to buy.
 * Each social link shows only when the store configured it, and the brands column leaves when the brands fail or
 * there are none, since the footer is never the place to report an error.
 */
@Component({
  selector: 'app-public-footer',
  imports: [RouterLink, SocialIconComponent],
  templateUrl: './public-footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicFooterComponent {
  protected readonly storeInfo = inject(StoreInfoStore);
  private readonly popularBrands = inject(PopularBrandsStore);

  protected readonly texts = footerTexts;
  protected readonly categories = catalogCategories;
  protected readonly listingPath = catalogListingPath;
  protected readonly brandsPath = catalogBrandsPath;

  protected readonly socialLinks = computed<SocialLink[]>(() => {
    const storeName = this.storeInfo.storeName();
    const urls: readonly [SocialNetwork, string | null][] = [
      ['instagram', this.storeInfo.instagramUrl()],
      ['facebook', this.storeInfo.facebookUrl()],
      ['whatsapp', this.storeInfo.whatsAppUrl()],
    ];
    return urls.flatMap(([network, url]) =>
      url ? [{ network, url, name: socialLinkName(networkNames[network], storeName) }] : [],
    );
  });
  protected readonly brands = computed(() =>
    this.popularBrands.brands().slice(0, footerBrandCount),
  );
  protected readonly whatsAppNumberName = computed(() => {
    const number = this.storeInfo.whatsAppNumber();
    return number ? whatsAppNumberLinkName(number) : null;
  });
  protected readonly copyright = computed(() => {
    const storeName = this.storeInfo.storeName();
    return storeName ? copyrightLine(new Date().getFullYear(), storeName) : null;
  });

  protected brandQueryParams(slug: string): Record<string, string> {
    return { [catalogFilterParams.brand]: slug };
  }
}
