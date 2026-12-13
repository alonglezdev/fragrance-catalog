import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ApiError } from '../../../core/errors/api-error';
import { firstErrorMessage } from '../../../core/errors/error-messages';
import { catalogListingPath } from '../../../core/navigation/catalog-links';
import { NavigationHistory } from '../../../core/navigation/navigation-history';
import { CatalogApi } from './catalog.api';

const slugParam = 'slug';

const isListingUrl = (url: string): boolean => {
  const path = url.split(/[?#]/)[0];
  return path === catalogListingPath;
};

const isNotFoundError = (error: unknown): boolean =>
  (error instanceof ApiError || error instanceof HttpErrorResponse) &&
  error.status === HttpStatusCode.NotFound;

/** State of the page of one perfume, chosen by the slug in the address. */
@Injectable()
export class ProductDetailStore {
  private readonly route = inject(ActivatedRoute);
  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get(slugParam) ?? undefined)),
    {
      initialValue: this.route.snapshot.paramMap.get(slugParam) ?? undefined,
    },
  );
  private readonly catalogApi = inject(CatalogApi);
  private readonly productResource = this.catalogApi.product(this.slug);
  private readonly relatedResource = this.catalogApi.relatedProducts(this.slug);
  private readonly navigationHistory = inject(NavigationHistory);

  /** The perfume, once loaded. */
  readonly product = computed(() => this.productResource.value());
  /** Whether the perfume is loading. */
  readonly isLoading = computed(() => this.productResource.isLoading());
  /** Whether the perfume does not exist or is hidden. */
  readonly isNotFound = computed(() => isNotFoundError(this.productResource.error()));
  /** Message of a failed load other than not found, or null. */
  readonly errorMessage = computed(() => {
    const error = this.productResource.error();
    return error && !this.isNotFound() ? firstErrorMessage(error) : null;
  });

  /** Perfumes to keep exploring; empty while they load or when they fail, since they are only a suggestion. */
  readonly relatedProducts = computed(() =>
    this.relatedResource.hasValue() ? this.relatedResource.value() : [],
  );
  /**
   * Address of the last listing the customer saw in this visit, with her filters, order and page, even after going
   * through other perfumes; null when she has not seen the listing, such as when she arrived by a shared link.
   */
  readonly listingUrl = computed(() => this.navigationHistory.lastUrlOf(catalogListingPath));
  /** Whether the page right before this one was the listing, so going back also returns to where she was in it. */
  readonly isListingPreviousPage = computed(() => {
    const previousUrl = this.navigationHistory.previousUrl();
    return previousUrl !== null && isListingUrl(previousUrl);
  });

  /** Loads the perfume again after a failure. */
  retry(): void {
    this.productResource.reload();
  }
}
