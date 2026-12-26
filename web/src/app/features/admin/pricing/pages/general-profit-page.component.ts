import { ViewportScroller } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { adminPricingPath } from '../../../../core/navigation/admin-links';
import { UnsavedChangesService } from '../../../../core/unsaved-changes/unsaved-changes.service';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { GeneralProfitFormComponent } from '../components/general-profit-form/general-profit-form.component';
import { PricingReviewComponent } from '../components/pricing-review/pricing-review.component';
import { PricingChange } from '../data-access/pricing-change';
import { PricingStore } from '../data-access/pricing.store';
import { flowPageClasses, injectReviewStep } from './review-step';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

/**
 * Changes the general profit. The form and the review share the page, with the step in the URL: the form stays as it
 * was while the review is on screen, so going back, also with the browser, keeps every field. Saving goes back to the
 * summary.
 */
@Component({
  selector: 'app-general-profit-page',
  imports: [
    ButtonComponent,
    EmptyStateComponent,
    GeneralProfitFormComponent,
    PricingReviewComponent,
    SkeletonComponent,
    PageHeaderComponent,
  ],
  templateUrl: './general-profit-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralProfitPage {
  protected readonly store = inject(PricingStore);
  private readonly router = inject(Router);
  private readonly scroller = inject(ViewportScroller);

  protected readonly now = new Date();
  protected readonly reviewStep = injectReviewStep(this.store);
  protected readonly isReviewing = computed(() => this.reviewStep.review() !== null);
  protected readonly pageClasses = computed(() => flowPageClasses(this.isReviewing()));
  private readonly isFormDirty = signal(false);
  private readonly isSaved = signal(false);
  private readonly hasUnsavedChanges = computed(
    () => !this.isSaved() && (this.isFormDirty() || this.isReviewing()),
  );
  protected readonly minProfit = computed(() => this.store.settings()?.minProfit ?? 0);

  constructor() {
    this.store.closeReview();
    this.store.clearProposalErrors();
    inject(UnsavedChangesService).track(this.hasUnsavedChanges, inject(DestroyRef));
  }

  protected leave(): void {
    void this.router.navigateByUrl(adminPricingPath);
  }

  protected async review(change: PricingChange): Promise<void> {
    if (await this.reviewStep.open(change)) {
      this.scroller.scrollToPosition([0, 0]);
    }
  }

  protected changeDirty(isDirty: boolean): void {
    this.isFormDirty.set(isDirty);
  }

  protected async save(): Promise<void> {
    if (await this.store.saveReview()) {
      this.isSaved.set(true);
      await this.router.navigateByUrl(adminPricingPath, { replaceUrl: true });
    }
  }
}
