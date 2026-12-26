import { ViewportScroller } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { adminPricingPath, pricingProductParam } from '../../../../core/navigation/admin-links';
import { UnsavedChangesService } from '../../../../core/unsaved-changes/unsaved-changes.service';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { ExceptionFormComponent } from '../components/exception-form/exception-form.component';
import { PricingReviewComponent } from '../components/pricing-review/pricing-review.component';
import {
  changeOfDraft,
  ExceptionDraft,
  ExceptionExample,
  exampleChangeOf,
  exampleProductOf,
  offerAvailabilityOf,
  previewedCompareAtPrice,
  previewedPrice,
  productsPricedBy,
} from '../data-access/exception-draft';
import { previewRequestOf } from '../data-access/pricing-change';
import { exceptionFormTitles, exceptionSteps } from '../data-access/pricing-labels';
import { PricingStore } from '../data-access/pricing.store';
import { flowPageClasses, injectReviewStep } from './review-step';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

const firstStepProgress = 50;

/**
 * Creates or edits an exception in two steps on the same page: defining it, with an example priced by the API as it
 * is written, and the review. The step is in the URL, so the back button of the browser returns to the first step,
 * which stays as it was while the review is on screen.
 */
@Component({
  selector: 'app-exception-page',
  imports: [
    ButtonComponent,
    EmptyStateComponent,
    ExceptionFormComponent,
    PricingReviewComponent,
    RouterLink,
    SkeletonComponent,
    PageHeaderComponent,
  ],
  templateUrl: './exception-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExceptionPage {
  protected readonly store = inject(PricingStore);
  private readonly router = inject(Router);
  private readonly scroller = inject(ViewportScroller);
  private readonly route = inject(ActivatedRoute);

  protected readonly now = new Date();
  protected readonly pricingPath = adminPricingPath;
  protected readonly firstStepProgress = firstStepProgress;
  protected readonly step = exceptionSteps.define;
  private readonly ruleId = this.route.snapshot.paramMap.get('ruleId');
  protected readonly isEditing = this.ruleId !== null;
  protected readonly preselectedProductId =
    this.route.snapshot.queryParamMap.get(pricingProductParam);
  protected readonly title = this.isEditing ? exceptionFormTitles.edit : exceptionFormTitles.create;
  protected readonly rule = computed(() => this.store.ruleById(this.ruleId));
  protected readonly isRuleMissing = computed(() => this.isEditing && this.rule() === null);
  protected readonly reviewStep = injectReviewStep(this.store);
  protected readonly isReviewing = computed(() => this.reviewStep.review() !== null);
  protected readonly pageClasses = computed(() => flowPageClasses(this.isReviewing()));
  private readonly isFormDirty = signal(false);
  private readonly isSaved = signal(false);
  private readonly hasUnsavedChanges = computed(
    () => !this.isSaved() && (this.isFormDirty() || this.isReviewing()),
  );
  protected readonly minProfit = computed(() => this.store.settings()?.minProfit ?? 0);
  private readonly draft = signal<ExceptionDraft | null>(null);
  private readonly exampleProduct = computed(() => {
    const draft = this.draft();
    return draft?.targetId ? exampleProductOf(draft, this.store.products()) : null;
  });
  private readonly pricedProducts = computed(() => {
    const draft = this.draft();
    return draft?.targetId ? productsPricedBy(draft, this.store.products()) : [];
  });
  protected readonly isOfferAvailable = computed(() =>
    this.store.isExampleLoading() || this.store.hasExampleError()
      ? null
      : offerAvailabilityOf(this.pricedProducts(), this.store.example()),
  );
  protected readonly example = computed<ExceptionExample | null>(() => {
    const product = this.exampleProduct();
    if (!product) {
      return null;
    }
    const preview = this.store.example();
    return {
      perfume: product,
      brandName: product.brandName,
      cost: product.cost,
      todayPrice: product.salePrice,
      newPrice: previewedPrice(preview, product),
      compareAtPrice: previewedCompareAtPrice(preview, product),
      isLoading: this.store.isExampleLoading(),
      hasError: this.store.hasExampleError(),
    };
  });

  constructor() {
    this.store.closeReview();
    this.store.clearProposalErrors();
    inject(UnsavedChangesService).track(this.hasUnsavedChanges, inject(DestroyRef));
    inject(DestroyRef).onDestroy(() => this.store.showExampleOf(undefined));
  }

  protected changeDraft(draft: ExceptionDraft): void {
    this.draft.set(draft);
    const exampleChange = exampleChangeOf(draft, this.rule());
    this.store.showExampleOf(exampleChange ? previewRequestOf(exampleChange) : undefined);
  }

  protected async next(draft: ExceptionDraft): Promise<void> {
    const change = changeOfDraft(draft, this.rule());
    if (change && (await this.reviewStep.open(change))) {
      this.scroller.scrollToPosition([0, 0]);
    }
  }

  protected close(): void {
    void this.router.navigateByUrl(adminPricingPath);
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
