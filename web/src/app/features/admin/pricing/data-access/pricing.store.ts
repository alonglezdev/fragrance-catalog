import { computed, inject, Injectable, signal } from '@angular/core';
import { PricingPreview, PricingRule } from '../../../../core/api/api-models';
import { ErrorMessage, errorMessagesOf } from '../../../../core/errors/error-messages';
import { ToastService } from '../../../../core/toast/toast.service';
import { PricingApi } from './pricing.api';
import { PricingChange, PricingChangeSource, previewRequestOf, sourceOf } from './pricing-change';

interface SourceErrors {
  readonly source: PricingChangeSource;
  readonly messages: readonly ErrorMessage[];
}

const successMessages: Readonly<Record<PricingChange['kind'], string>> = {
  settings: 'Guardaste la configuración de precios.',
  ranges: 'Guardaste los rangos.',
  newRule: 'Creaste la regla.',
  ruleChange: 'Guardaste la regla.',
  activateRule: 'Activaste la regla.',
  deactivateRule: 'Desactivaste la regla.',
};

/**
 * State of the pricing page. No change of prices is saved directly: it is first sent to the preview, and only the
 * change on screen in the preview can be confirmed and saved. Errors of a change go back to the form it came from.
 */
@Injectable()
export class PricingStore {
  private readonly api = inject(PricingApi);
  private readonly toastService = inject(ToastService);
  private readonly configuration = this.api.configuration();
  private readonly productList = this.api.products();
  private readonly previewedChange = signal<PricingChange | null>(null);
  private readonly previewResult = signal<PricingPreview | null>(null);
  private readonly changeErrors = signal<SourceErrors | null>(null);
  private readonly isPreviewingNow = signal(false);
  private readonly isSavingNow = signal(false);

  /** Store-wide settings, or null until they load. */
  readonly settings = computed(() => this.configuration.value()?.settings ?? null);
  /** Base ranges, cheapest first. */
  readonly ranges = computed(() => this.configuration.value()?.ranges ?? []);
  /** Brand and product exceptions, active or not. */
  readonly rules = computed(() => this.configuration.value()?.rules ?? []);
  /** Products that can get a rule. */
  readonly products = computed(() => this.productList.value());
  /** "Brand Name" of each product by its id, to name the target of product rules. */
  readonly productNames = computed(
    () =>
      new Map(
        this.productList
          .value()
          .map((product) => [product.id, `${product.brandName} ${product.name}`]),
      ),
  );
  /** Whether the configuration is loading. */
  readonly isLoading = computed(
    () => this.configuration.isLoading() && !this.configuration.hasValue(),
  );
  /** Message of a failed load, or null. */
  readonly errorMessage = computed(() => {
    const error = this.configuration.error();
    return error ? (errorMessagesOf(error)[0]?.message ?? null) : null;
  });
  /** The change waiting for confirmation in the preview. */
  readonly pendingChange = this.previewedChange.asReadonly();
  /** What the pending change would do to the prices. */
  readonly preview = this.previewResult.asReadonly();
  /** Whether a preview is on its way. */
  readonly isPreviewing = this.isPreviewingNow.asReadonly();
  /** Whether a confirmed change is being saved. */
  readonly isSaving = this.isSavingNow.asReadonly();
  /** Whether the page is waiting for the API and should not start another change. */
  readonly isBusy = computed(() => this.isPreviewingNow() || this.isSavingNow());

  /** Errors of the last change proposed from a form. */
  errorsFor(source: PricingChangeSource): readonly ErrorMessage[] {
    const errors = this.changeErrors();
    return errors?.source === source ? errors.messages : [];
  }

  /** Name of what a rule targets; brand names are not available to the panel yet. */
  targetNameOf(rule: PricingRule): string | null {
    return rule.scope === 'Product' ? (this.productNames().get(rule.targetId) ?? null) : null;
  }

  /** Loads the configuration again. */
  retry(): void {
    this.configuration.reload();
  }

  /** Clears the errors of a form, as when it is opened again. */
  clearErrors(source: PricingChangeSource): void {
    if (this.changeErrors()?.source === source) {
      this.changeErrors.set(null);
    }
  }

  /** Shows the errors a form found before calling the API. */
  showErrors(source: PricingChangeSource, messages: readonly ErrorMessage[]): void {
    this.changeErrors.set({ source, messages });
  }

  /** Asks the API what a change would do. On success the preview waits for confirmation; on errors, its form shows them. */
  async requestPreview(change: PricingChange): Promise<void> {
    if (this.isBusy()) {
      return;
    }
    this.isPreviewingNow.set(true);
    this.clearErrors(sourceOf(change));
    try {
      this.previewResult.set(await this.api.preview(previewRequestOf(change)));
      this.previewedChange.set(change);
    } catch (error: unknown) {
      this.changeErrors.set({ source: sourceOf(change), messages: errorMessagesOf(error) });
    } finally {
      this.isPreviewingNow.set(false);
    }
  }

  /** Drops the change on preview without saving it. */
  cancelPreview(): void {
    this.previewedChange.set(null);
    this.previewResult.set(null);
  }

  /** Saves the change on preview. Returns whether it was saved; nothing is saved without a preview. */
  async confirmPreview(): Promise<boolean> {
    const change = this.previewedChange();
    if (!change || !this.previewResult() || this.isSavingNow()) {
      return false;
    }
    this.isSavingNow.set(true);
    try {
      await this.save(change);
      this.cancelPreview();
      this.configuration.reload();
      this.toastService.success(successMessages[change.kind]);
      return true;
    } catch (error: unknown) {
      this.cancelPreview();
      this.changeErrors.set({ source: sourceOf(change), messages: errorMessagesOf(error) });
      return false;
    } finally {
      this.isSavingNow.set(false);
    }
  }

  private save(change: PricingChange): Promise<unknown> {
    switch (change.kind) {
      case 'settings':
        return this.api.saveSettings(change.settings);
      case 'ranges':
        return this.api.saveRanges(change.ranges);
      case 'newRule':
        return this.api.createRule(change.rule);
      case 'ruleChange':
        return this.api.updateRule(change.ruleId, change.change);
      case 'activateRule':
        return this.api.activateRule(change.rule.id);
      case 'deactivateRule':
        return this.api.deactivateRule(change.rule.id);
    }
  }
}
