import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PricingRule } from '../../../../core/api/api-models';
import {
  adminExceptionPath,
  adminGeneralProfitPath,
  adminNewExceptionPath,
} from '../../../../core/navigation/admin-links';
import { targetText } from '../../../../core/price-source/rule-target';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { ConfirmDialogComponent } from '../../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SectionHeaderComponent } from '../../../../shared/ui/section-header/section-header.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { ErrorSummaryComponent } from '../components/error-summary/error-summary.component';
import {
  ExceptionActionRequest,
  ExceptionListComponent,
} from '../components/exception-list/exception-list.component';
import { GeneralProfitSummaryComponent } from '../components/general-profit-summary/general-profit-summary.component';
import { PriceTesterComponent } from '../components/price-tester/price-tester.component';
import { PricingReviewComponent } from '../components/pricing-review/pricing-review.component';
import { PricingChange } from '../data-access/pricing-change';
import { pausedRemovalMessage, pausedRemovalTexts } from '../data-access/pricing-labels';
import { PricingStore } from '../data-access/pricing.store';
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header.component';

/**
 * Summary of pricing: the general profit in words, a perfume to try, and the exceptions with their menu. Pausing,
 * resuming and deleting an active exception open the review here; deleting a paused one only asks for confirmation.
 */
@Component({
  selector: 'app-pricing-summary-page',
  imports: [
    PageHeaderComponent,
    ButtonComponent,
    ConfirmDialogComponent,
    EmptyStateComponent,
    ErrorSummaryComponent,
    ExceptionListComponent,
    GeneralProfitSummaryComponent,
    PriceTesterComponent,
    PricingReviewComponent,
    RouterLink,
    SectionHeaderComponent,
    SkeletonComponent,
  ],
  templateUrl: './pricing-summary-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingSummaryPage {
  protected readonly store = inject(PricingStore);
  private readonly router = inject(Router);
  private readonly scroller = inject(ViewportScroller);

  protected readonly now = new Date();
  protected readonly generalProfitPath = adminGeneralProfitPath;
  protected readonly newExceptionPath = adminNewExceptionPath;
  protected readonly removalTexts = pausedRemovalTexts;
  protected readonly minProfit = computed(() => this.store.settings()?.minProfit ?? 0);
  protected readonly ruleToDelete = signal<PricingRule | null>(null);
  protected readonly isDeleteOpen = computed(() => this.ruleToDelete() !== null);
  protected readonly deleteMessage = computed(() => {
    const rule = this.ruleToDelete();
    return rule ? pausedRemovalMessage(targetText(rule)) : '';
  });

  constructor() {
    this.store.closeReview();
    this.store.clearProposalErrors();
  }

  protected act({ rule, action }: ExceptionActionRequest): void {
    switch (action) {
      case 'edit':
        void this.router.navigateByUrl(adminExceptionPath(rule.id));
        return;
      case 'pause':
        void this.review({ kind: 'pauseRule', rule });
        return;
      case 'resume':
        void this.review({ kind: 'resumeRule', rule });
        return;
      case 'remove':
        if (rule.isActive) {
          void this.review({ kind: 'removeRule', rule });
          return;
        }
        this.ruleToDelete.set(rule);
    }
  }

  protected changeDeleteOpen(isOpen: boolean): void {
    if (!isOpen) {
      this.ruleToDelete.set(null);
    }
  }

  protected async confirmDelete(): Promise<void> {
    const rule = this.ruleToDelete();
    if (!rule) {
      return;
    }
    await this.store.deletePausedRule(rule);
    this.ruleToDelete.set(null);
  }

  protected async save(): Promise<void> {
    if (await this.store.saveReview()) {
      this.scroller.scrollToPosition([0, 0]);
    }
  }

  private async review(change: PricingChange): Promise<void> {
    if (await this.store.requestReview(change)) {
      this.scroller.scrollToPosition([0, 0]);
    }
  }
}
