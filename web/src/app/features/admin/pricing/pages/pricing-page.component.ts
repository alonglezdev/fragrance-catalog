import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  PriceRangeDefinition,
  PricingRule,
  PricingSettingsValues,
} from '../../../../core/api/api-models';
import { pricingProductParam } from '../../../../core/navigation/admin-links';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { DialogComponent } from '../../../../shared/ui/dialog/dialog.component';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../../../shared/ui/skeleton/skeleton.component';
import { ErrorSummaryComponent } from '../components/error-summary/error-summary.component';
import { PriceRangeEditorComponent } from '../components/price-range-editor/price-range-editor.component';
import { PricingPreviewDialogComponent } from '../components/pricing-preview-dialog/pricing-preview-dialog.component';
import { PricingRuleFormComponent } from '../components/pricing-rule-form/pricing-rule-form.component';
import { PricingRuleListComponent } from '../components/pricing-rule-list/pricing-rule-list.component';
import { PricingSettingsFormComponent } from '../components/pricing-settings-form/pricing-settings-form.component';
import { PricingChange, sourceOf } from '../data-access/pricing-change';
import { ruleFormTitles } from '../data-access/pricing-labels';
import { PricingStore } from '../data-access/pricing.store';

/**
 * Pricing of the panel: general settings, base ranges and exceptions. Every change goes through the preview, and only
 * confirming the preview saves it.
 */
@Component({
  selector: 'app-pricing-page',
  imports: [
    ButtonComponent,
    CardComponent,
    DialogComponent,
    EmptyStateComponent,
    ErrorSummaryComponent,
    PriceRangeEditorComponent,
    PricingPreviewDialogComponent,
    PricingRuleFormComponent,
    PricingRuleListComponent,
    PricingSettingsFormComponent,
    SkeletonComponent,
  ],
  providers: [PricingStore],
  templateUrl: './pricing-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingPage {
  protected readonly store = inject(PricingStore);
  protected readonly preselectedProductId = signal(
    inject(ActivatedRoute).snapshot.queryParamMap.get(pricingProductParam),
  );
  protected readonly isRuleFormOpen = signal(this.preselectedProductId() !== null);
  protected readonly editedRule = signal<PricingRule | null>(null);

  protected readonly ruleFormTitle = computed(() =>
    this.editedRule() ? ruleFormTitles.edit : ruleFormTitles.create,
  );
  protected readonly editedTargetName = computed(() => {
    const rule = this.editedRule();
    return rule ? this.store.targetNameOf(rule) : null;
  });
  protected readonly isPreviewOpen = computed(() => this.store.preview() !== null);
  protected readonly settingsErrors = computed(() => this.store.errorsFor('settings'));
  protected readonly rangeErrors = computed(() => this.store.errorsFor('ranges'));
  protected readonly ruleErrors = computed(() => this.store.errorsFor('rule'));

  protected openNewRule(): void {
    this.store.clearErrors('rule');
    this.editedRule.set(null);
    this.isRuleFormOpen.set(true);
  }

  protected openRule(rule: PricingRule): void {
    this.store.clearErrors('rule');
    this.preselectedProductId.set(null);
    this.editedRule.set(rule);
    this.isRuleFormOpen.set(true);
  }

  protected changeRuleFormOpen(isOpen: boolean): void {
    this.isRuleFormOpen.set(isOpen);
    if (!isOpen) {
      this.preselectedProductId.set(null);
    }
  }

  protected toggleRule(rule: PricingRule): void {
    const change: PricingChange = rule.isActive
      ? { kind: 'deactivateRule', rule, now: new Date() }
      : { kind: 'activateRule', rule };
    void this.store.requestPreview(change);
  }

  protected preview(change: PricingChange): void {
    void this.store.requestPreview(change);
  }

  protected previewSettings(settings: PricingSettingsValues): void {
    this.preview({ kind: 'settings', settings });
  }

  protected previewRanges(ranges: PriceRangeDefinition[]): void {
    this.preview({ kind: 'ranges', ranges });
  }

  protected changePreviewOpen(isOpen: boolean): void {
    if (!isOpen) {
      this.store.cancelPreview();
    }
  }

  protected async confirmPreview(): Promise<void> {
    const change = this.store.pendingChange();
    const isSaved = await this.store.confirmPreview();
    if (isSaved && change && sourceOf(change) === 'rule') {
      this.changeRuleFormOpen(false);
    }
  }
}
