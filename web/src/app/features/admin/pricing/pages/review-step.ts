import { Location } from '@angular/common';
import { computed, effect, inject, Signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { pricingReviewStep, pricingStepParam } from '../../../../core/navigation/admin-links';
import { PricingChange } from '../data-access/pricing-change';
import { PricingReview, PricingStore } from '../data-access/pricing.store';

/** The review step of a page that edits prices, kept in the URL so the back button of the browser returns to the form. */
export interface ReviewStep {
  /** The review on screen, or null while the form is. */
  readonly review: Signal<PricingReview | null>;
  /** Sends the change to the preview and, if the API accepts it, moves to the review. */
  open(change: PricingChange): Promise<boolean>;
  /** Returns to the form, as the back button of the browser does. */
  back(): void;
}

/**
 * Ties the review of the store to the step param of the URL. Leaving the review step closes the review; arriving at it
 * without a review, as when the address is opened directly, goes back to the form.
 */
export function injectReviewStep(store: PricingStore): ReviewStep {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const location = inject(Location);
  const step = toSignal(route.queryParamMap.pipe(map((params) => params.get(pricingStepParam))), {
    initialValue: route.snapshot.queryParamMap.get(pricingStepParam),
  });
  const isOnReviewStep = computed(() => step() === pricingReviewStep);

  const goToStep = (stepName: string | null, replaceUrl: boolean): Promise<boolean> =>
    router.navigate([], {
      relativeTo: route,
      queryParams: { [pricingStepParam]: stepName },
      queryParamsHandling: 'merge',
      replaceUrl,
    });

  effect(() => {
    const isReviewStep = isOnReviewStep();
    untracked(() => {
      if (!isReviewStep) {
        store.closeReview();
        return;
      }
      if (store.review() === null) {
        void goToStep(null, true);
      }
    });
  });

  return {
    review: computed(() => (isOnReviewStep() ? store.review() : null)),
    open: async (change) =>
      (await store.requestReview(change)) && goToStep(pricingReviewStep, false),
    back: () => location.back(),
  };
}

/** Width of a page that edits prices: a form reads best narrow, and its review uses the room of a laptop for columns. */
export function flowPageClasses(isReviewing: boolean): string {
  return `flex flex-col gap-6 ${isReviewing ? 'max-w-4xl' : 'max-w-2xl'}`;
}
