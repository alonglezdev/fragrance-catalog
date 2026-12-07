import { computed, inject, Injectable, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs';
import {
  PricingPreview,
  PricingPreviewRequest,
  PricingRule,
} from '../../../../core/api/api-models';
import {
  ErrorMessage,
  errorMessagesOf,
  firstErrorMessage,
} from '../../../../core/errors/error-messages';
import { ToastService } from '../../../../core/toast/toast.service';
import { PricingApi } from './pricing.api';
import { PricingChange, previewRequestOf } from './pricing-change';
import { pausedRemovalTexts, pricingSavedLabels } from './pricing-labels';

/** A change waiting in the review, with what it would do to every price. */
export interface PricingReview {
  /** The change that saving would send. */
  readonly change: PricingChange;
  /** What the API says the change does to the prices. */
  readonly preview: PricingPreview;
}

const examplePreviewDelayMs = 400;

/**
 * State of the pricing screens, shared by the summary, the general profit and the exception pages. No change of prices
 * is saved directly: it is first sent to the preview and shown in the review, and only the change in the review can be
 * saved. Errors of the preview go back to the form; errors of saving stay in the review.
 */
@Injectable()
export class PricingStore {
  private readonly api = inject(PricingApi);
  private readonly toastService = inject(ToastService);
  private readonly configuration = this.api.configuration();
  private readonly productList = this.api.products();
  private readonly brandList = this.api.brands();
  private readonly currentReview = signal<PricingReview | null>(null);
  private readonly currentProposalErrors = signal<readonly ErrorMessage[]>([]);
  private readonly currentSaveErrors = signal<readonly ErrorMessage[]>([]);
  private readonly isPreviewingNow = signal(false);
  private readonly isSavingNow = signal(false);
  private readonly exampleRequest = signal<PricingPreviewRequest | undefined>(undefined);
  private readonly settledExampleRequest = toSignal(
    toObservable(this.exampleRequest).pipe(debounceTime(examplePreviewDelayMs)),
    { initialValue: undefined },
  );
  private readonly examplePreview = this.api.previewOf(() => this.settledExampleRequest());
  private readonly priceWithoutRuleRequest = signal<PricingPreviewRequest | undefined>(undefined);
  private readonly priceWithoutRulePreview = this.api.previewOf(() =>
    this.priceWithoutRuleRequest(),
  );

  /** General pricing settings, or null until they load. */
  readonly settings = computed(() => this.configuration.value()?.settings ?? null);
  /** Ranges of the general profit, cheapest first. */
  readonly ranges = computed(() => this.configuration.value()?.ranges ?? []);
  /** Exceptions for brands and perfumes, active or paused. */
  readonly rules = computed(() => this.configuration.value()?.rules ?? []);
  /** Every perfume with its cost, price, profit and the rule that sets it. */
  readonly products = computed(() => this.productList.value());
  /** Brands an exception can target. */
  readonly brands = computed(() => this.brandList.value());
  /** Whether the configuration is loading for the first time. */
  readonly isLoading = computed(
    () => this.configuration.isLoading() && !this.configuration.hasValue(),
  );
  /** Message of a failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.configuration.error();
    return error ? firstErrorMessage(error) : null;
  });
  /** The change waiting in the review, or null. */
  readonly review = this.currentReview.asReadonly();
  /** Errors the API found in the last change proposed from a form or a menu. */
  readonly proposalErrors = this.currentProposalErrors.asReadonly();
  /** Errors of the last failed save, shown in the review. */
  readonly saveErrors = this.currentSaveErrors.asReadonly();
  /** Whether a change is being sent to the preview. */
  readonly isPreviewing = this.isPreviewingNow.asReadonly();
  /** Whether the change in the review is being saved. */
  readonly isSaving = this.isSavingNow.asReadonly();
  /** Whether the screens wait for the API and should not start another change. */
  readonly isBusy = computed(() => this.isPreviewingNow() || this.isSavingNow());
  /** What the change being written in a form would do, once the API answered for the latest version of it. */
  readonly example = computed(() =>
    this.exampleRequest() === this.settledExampleRequest()
      ? this.examplePreview.value()
      : undefined,
  );
  /** Whether the example of the form is waiting for the API. */
  readonly isExampleLoading = computed(
    () =>
      this.exampleRequest() !== undefined &&
      (this.exampleRequest() !== this.settledExampleRequest() || this.examplePreview.isLoading()),
  );
  /** Whether the API rejected the change written in the form, so it has no example price. */
  readonly hasExampleError = computed(
    () => this.example() === undefined && this.examplePreview.error() !== undefined,
  );
  /** What the prices would be without the exception being edited, for the price customers see crossed out. */
  readonly pricesWithoutRule = computed(() => this.priceWithoutRulePreview.value());

  /** The exception with that id, or null. */
  ruleById(ruleId: string | null): PricingRule | null {
    return this.rules().find((rule) => rule.id === ruleId) ?? null;
  }

  /** Loads the configuration again. */
  retry(): void {
    this.configuration.reload();
  }

  /** Asks the API for the example of the change being written; undefined stops asking. Waits until typing pauses. */
  showExampleOf(request: PricingPreviewRequest | undefined): void {
    this.exampleRequest.set(request);
  }

  /** Asks the API what the prices would be without an exception, or stops asking with null. */
  comparePricesWithoutRule(ruleId: string | null): void {
    this.priceWithoutRuleRequest.set(ruleId ? { ruleRemoval: { ruleId } } : undefined);
  }

  /** Sends a change to the preview. On success the review opens; on errors, they go back to where it came from. */
  async requestReview(change: PricingChange): Promise<boolean> {
    if (this.isBusy()) {
      return false;
    }
    this.isPreviewingNow.set(true);
    this.currentProposalErrors.set([]);
    try {
      const preview = await this.api.preview(previewRequestOf(change));
      this.currentSaveErrors.set([]);
      this.currentReview.set({ change, preview });
      return true;
    } catch (error: unknown) {
      this.currentProposalErrors.set(errorMessagesOf(error));
      return false;
    } finally {
      this.isPreviewingNow.set(false);
    }
  }

  /** Leaves the review without saving, keeping the form as it was. */
  closeReview(): void {
    this.currentReview.set(null);
    this.currentSaveErrors.set([]);
  }

  /** Forgets the errors of the last proposal, as when a screen opens. */
  clearProposalErrors(): void {
    this.currentProposalErrors.set([]);
  }

  /** Saves the change in the review. Returns whether it was saved; nothing is saved without a review. */
  async saveReview(): Promise<boolean> {
    const review = this.currentReview();
    if (!review || this.isSavingNow()) {
      return false;
    }
    this.isSavingNow.set(true);
    this.currentSaveErrors.set([]);
    try {
      await this.save(review.change);
      this.currentReview.set(null);
      this.reloadAll();
      this.toastService.success(pricingSavedLabels[review.change.kind]);
      return true;
    } catch (error: unknown) {
      this.currentSaveErrors.set(errorMessagesOf(error));
      return false;
    } finally {
      this.isSavingNow.set(false);
    }
  }

  /** Deletes a paused exception, which moves no price, so it needs no review. Returns whether it was deleted. */
  async deletePausedRule(rule: PricingRule): Promise<boolean> {
    if (rule.isActive || this.isBusy()) {
      return false;
    }
    this.isSavingNow.set(true);
    try {
      await this.api.deleteRule(rule.id);
      this.reloadAll();
      this.toastService.success(pausedRemovalTexts.done);
      return true;
    } catch (error: unknown) {
      this.toastService.error(firstErrorMessage(error));
      return false;
    } finally {
      this.isSavingNow.set(false);
    }
  }

  private reloadAll(): void {
    this.configuration.reload();
    this.productList.reload();
  }

  private async save(change: PricingChange): Promise<void> {
    switch (change.kind) {
      case 'general':
        if (change.ranges) {
          await this.api.saveRanges(change.ranges);
        }
        await this.api.saveSettings(change.settings);
        return;
      case 'newRule':
        await this.api.createRule(change.rule);
        return;
      case 'ruleChange':
        await this.api.updateRule(change.rule.id, change.change);
        return;
      case 'pauseRule':
        await this.api.deactivateRule(change.rule.id);
        return;
      case 'resumeRule':
        await this.api.activateRule(change.rule.id);
        return;
      case 'removeRule':
        await this.api.deleteRule(change.rule.id);
        return;
    }
  }
}
