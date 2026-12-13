import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { CatalogProduct } from '../../../../core/api/api-models';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { homeTexts } from '../../data-access/catalog-labels';
import {
  compactShelfMaxCount,
  priorityCardCount,
  shelfClasses,
} from '../../data-access/product-grid';
import { ProductCardComponent } from '../product-card/product-card.component';

/** Link from a row of perfumes to the listing that holds the rest. */
export interface ShelfLink {
  readonly label: string;
  readonly queryParams: Params;
}

const placeholderCount = 4;

/**
 * A titled row of perfumes on the home page. On a phone it slides sideways and lets the next card peek out, so the
 * customer sees there is more; from a tablet up it is a grid of four columns. A row of one or two shows wide cards with
 * the photo beside the text, so it does not look half loaded.
 */
@Component({
  selector: 'app-product-shelf',
  imports: [
    RouterLink,
    ButtonComponent,
    EmptyStateComponent,
    SkeletonComponent,
    ProductCardComponent,
  ],
  templateUrl: './product-shelf.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductShelfComponent {
  readonly title = input.required<string>();
  readonly headingId = input.required<string>();
  readonly products = input.required<readonly CatalogProduct[]>();
  readonly isLoading = input(false);
  readonly hasError = input(false);
  readonly errorHint = input('');
  readonly link = input<ShelfLink | null>(null);
  readonly hasPriorityPhotos = input(false);
  readonly retry = output();

  protected readonly texts = homeTexts;
  protected readonly classes = shelfClasses;
  protected readonly placeholders = Array.from({ length: placeholderCount }, (_, index) => index);
  protected readonly isCompact = computed(() => this.products().length <= compactShelfMaxCount);
  protected readonly trackClasses = computed(() =>
    this.isCompact() ? shelfClasses.compactTrack : shelfClasses.track,
  );
  protected readonly itemClasses = computed(() =>
    this.isCompact() ? shelfClasses.compactItem : shelfClasses.item,
  );
  protected readonly cardOrientation = computed(() =>
    this.isCompact() ? 'horizontal' : 'vertical',
  );
  protected readonly cards = computed(() =>
    this.products().map((product, index) => {
      const isPriority = this.hasPriorityPhotos() && index < priorityCardCount;
      return { product, isPriority, key: `${product.slug}:${isPriority}` };
    }),
  );
}
