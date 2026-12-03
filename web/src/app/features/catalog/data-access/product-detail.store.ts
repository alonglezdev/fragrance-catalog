import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ApiError } from '../../../core/errors/api-error';
import { errorMessagesOf } from '../../../core/errors/error-messages';
import { CatalogApi } from './catalog.api';

const slugParam = 'slug';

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
  private readonly productResource = inject(CatalogApi).product(this.slug);

  /** The perfume, once loaded. */
  readonly product = computed(() => this.productResource.value());
  /** Whether the perfume is loading. */
  readonly isLoading = computed(() => this.productResource.isLoading());
  /** Whether the perfume does not exist or is hidden. */
  readonly isNotFound = computed(() => isNotFoundError(this.productResource.error()));
  /** Message of a failed load other than not found, or null. */
  readonly errorMessage = computed(() => {
    const error = this.productResource.error();
    return error && !this.isNotFound() ? (errorMessagesOf(error)[0]?.message ?? null) : null;
  });

  /** Loads the perfume again after a failure. */
  retry(): void {
    this.productResource.reload();
  }
}
