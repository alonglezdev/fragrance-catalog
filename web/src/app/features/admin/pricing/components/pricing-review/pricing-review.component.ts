import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { AdminProduct } from '../../../../../core/api/api-models';
import { ErrorMessage } from '../../../../../core/errors/error-messages';
import { targetPerfumeOf } from '../../../../../core/price-source/rule-target';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { ConfirmDialogComponent } from '../../../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { profitTextClasses, ProfitTone, profitTone } from '../../../../../shared/util/profit-tone';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { PricePipe } from '../../../../../shared/util/price.pipe';
import { exceptionOf, isExceptionEdit } from '../../data-access/pricing-change';
import {
  lossConfirmMessage,
  lossConfirmTexts,
  lossWarning,
  lowProfitWarning,
  profitText,
  reviewBackLabel,
  reviewLabels,
  reviewSaveLabels,
  exceptionSteps,
  nothingSavedText,
  reviewSummaryOf,
  reviewTitle,
  offerOnlyChange,
  unchangedNote,
} from '../../data-access/pricing-labels';
import { PricingReview } from '../../data-access/pricing.store';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';
import { PricingActionBarComponent } from '../pricing-action-bar/pricing-action-bar.component';
import { TextActionDirective } from '../../../../../shared/ui/text-action/text-action.directive';
import { RowListDirective } from '../../../../../shared/ui/row-list/row-list.directive';
import { PageHeaderComponent } from '../../../../../shared/ui/page-header/page-header.component';

const firstListedChanges = 100;
const completeProgress = 100;

const profitLineClasses: Readonly<Record<ProfitTone, string>> = {
  loss: `font-medium ${profitTextClasses.loss}`,
  low: `font-medium ${profitTextClasses.low}`,
  healthy: 'text-muted',
};

const riskClasses = (count: number, tone: ProfitTone): string =>
  count > 0 ? profitTextClasses[tone] : profitTextClasses.healthy;

const profitLineOf = (profit: number, tone: ProfitTone, minProfit: number): string => {
  switch (tone) {
    case 'loss':
      return lossWarning(profit);
    case 'low':
      return lowProfitWarning(profit, minProfit);
    case 'healthy':
      return profitText(profit);
  }
};

/**
 * Review of a pricing change, the only place that saves it: what changes, how many perfumes move and how many of them
 * would lose money or earn too little, then the price of each one today and after the change, with the new profit. Only
 * the first ones are listed until the administrator asks for the rest. A perfume that keeps its price and only
 * gains, loses or changes its crossed-out offer price says so instead of showing the same price twice. Nothing is saved
 * until the main button is pressed, and a change that sells below cost asks first whether to sell at a loss.
 */
@Component({
  selector: 'app-pricing-review',
  imports: [
    ButtonComponent,
    BadgeComponent,
    ConfirmDialogComponent,
    ErrorSummaryComponent,
    PricePipe,
    PricingActionBarComponent,
    ProductNameComponent,
    PageHeaderComponent,
    RowListDirective,
    TextActionDirective,
  ],
  templateUrl: './pricing-review.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingReviewComponent {
  /** The change and what it does to the prices. */
  readonly review = input.required<PricingReview>();
  /** Every perfume, to tell which ones of a brand keep their own exception. */
  readonly products = input<readonly AdminProduct[]>([]);
  /** Profit under which a price gets a warning. */
  readonly minProfit = input.required<number>();
  /** Errors of the last failed save. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** Whether the change is being saved. */
  readonly isSaving = input(false);
  /** Instant the dates are compared with. */
  readonly now = input.required<Date>();
  /** The administrator goes back without saving. */
  readonly backRequested = output();
  /** The administrator saves the change, after accepting the loss when there is one. */
  readonly saveRequested = output();

  protected readonly labels = reviewLabels;
  protected readonly isExpanded = signal(false);
  protected readonly isAskingLoss = signal(false);
  protected readonly lossTexts = lossConfirmTexts;
  protected readonly lossMessage = computed(() =>
    lossConfirmMessage(this.review().preview.lossCount, this.review().preview.totalLoss),
  );

  private readonly change = computed(() => this.review().change);
  private readonly isExceptionFlow = computed(() => isExceptionEdit(this.change()));
  protected readonly nothingSaved = nothingSavedText;
  protected readonly step = computed(() =>
    this.isExceptionFlow() ? exceptionSteps.review : undefined,
  );
  protected readonly progress = computed(() => (this.isExceptionFlow() ? completeProgress : null));
  protected readonly summary = computed(() => reviewSummaryOf(this.change(), this.now()));
  protected readonly summaryPerfume = computed(() => {
    const exception = exceptionOf(this.change());
    return exception ? targetPerfumeOf(exception) : null;
  });
  protected readonly title = computed(() => reviewTitle(this.review().preview.changedCount));
  protected readonly saveLabel = computed(() => reviewSaveLabels[this.change().kind]);
  protected readonly saveVariant = computed(() =>
    this.change().kind === 'removeRule' ? 'danger' : 'primary',
  );
  protected readonly backLabel = computed(() => reviewBackLabel(this.change().kind));
  protected readonly note = computed(() => {
    const exception = exceptionOf(this.change());
    return exception?.scope === 'Brand'
      ? unchangedNote({ id: exception.targetId, name: exception.targetName }, this.products())
      : null;
  });
  protected readonly listedChanges = computed(() =>
    this.review()
      .preview.changes.slice(0, this.isExpanded() ? undefined : firstListedChanges)
      .map((change) => {
        const tone = profitTone(change.proposedProfit, change.isLowProfit);
        return {
          ...change,
          offerOnly: offerOnlyChange(change),
          profitClasses: profitLineClasses[tone],
          profitLine: profitLineOf(change.proposedProfit, tone, this.minProfit()),
        };
      }),
  );
  protected readonly hiddenCount = computed(
    () => this.review().preview.changes.length - this.listedChanges().length,
  );
  protected readonly hasHiddenChanges = computed(() => this.hiddenCount() > 0);
  protected readonly hiddenText = computed(() =>
    reviewLabels.listed(this.listedChanges().length, this.review().preview.changes.length),
  );
  protected readonly showRestLabel = computed(() => reviewLabels.showRest(this.hiddenCount()));
  protected readonly risks = computed(() => {
    const { changes, lossCount } = this.review().preview;
    const lowProfitCount = changes.filter(
      (change) => profitTone(change.proposedProfit, change.isLowProfit) === 'low',
    ).length;
    return [
      { label: reviewLabels.losses, count: lossCount, classes: riskClasses(lossCount, 'loss') },
      {
        label: reviewLabels.lowProfits,
        count: lowProfitCount,
        classes: riskClasses(lowProfitCount, 'low'),
      },
    ];
  });
  protected readonly hasChanges = computed(() => this.review().preview.changes.length > 0);

  protected save(): void {
    if (this.review().preview.lossCount > 0) {
      this.isAskingLoss.set(true);
      return;
    }
    this.saveRequested.emit();
  }

  protected acceptLoss(): void {
    this.isAskingLoss.set(false);
    this.saveRequested.emit();
  }
}
