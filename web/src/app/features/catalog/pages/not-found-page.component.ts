import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { SeoService } from '../../../core/seo/seo.service';
import { StoreInfoStore } from '../../../core/store-info/store-info.store';
import { NotFoundContentComponent } from '../components/not-found-content/not-found-content.component';
import { catalogPageTexts } from '../data-access/catalog-labels';

/** Page for any address that does not exist; answers 404 on the server. */
@Component({
  selector: 'app-not-found-page',
  imports: [NotFoundContentComponent],
  template: '<div class="mx-auto max-w-3xl px-4 py-10"><app-not-found-content /></div>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  private readonly seo = inject(SeoService);
  private readonly storeInfo = inject(StoreInfoStore);

  constructor() {
    this.seo.markAsNotFound();
    effect(() =>
      this.seo.setPage({
        title: catalogPageTexts.notFoundTitle,
        storeName: this.storeInfo.storeName(),
        description: catalogPageTexts.pageNotFoundDescription,
        canonicalPath: '/',
        isHidden: true,
      }),
    );
  }
}
