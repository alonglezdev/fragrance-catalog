import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  AdminBrand,
  AdminProduct,
  PriceAction,
  PricingRule,
  PricingRuleScope,
} from '../../../../../core/api/api-models';
import {
  ErrorMessage,
  formMessages,
  messageForCode,
} from '../../../../../core/errors/error-messages';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../../../../../shared/ui/select-field/select-field.component';
import { TextFieldComponent } from '../../../../../shared/ui/text-field/text-field.component';
import { searchableText } from '../../../../../shared/util/searchable-text';
import { PricingChange } from '../../data-access/pricing-change';
import {
  priceActionLabels,
  ruleScopeLabels,
  ruleTargetTexts,
} from '../../data-access/pricing-labels';
import {
  endDateText,
  endsAtOf,
  startDateText,
  startOfDay,
  startsAtOf,
} from '../../data-access/rule-dates';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';

interface RuleTarget {
  readonly id: string;
  readonly label: string;
}

const maxTargetMatches = 8;
const defaultRuleAction: PriceAction = 'AddPercent';
const defaultScope: PricingRuleScope = 'Product';

const isPriceAction = (value: string): value is PriceAction =>
  Object.hasOwn(priceActionLabels, value);

const isRuleScope = (value: string): value is PricingRuleScope =>
  Object.hasOwn(ruleScopeLabels, value);

const productTarget = (product: AdminProduct): RuleTarget => ({
  id: product.id,
  label: `${product.brandName} ${product.name}`,
});

const brandTarget = (brand: AdminBrand): RuleTarget => ({ id: brand.id, label: brand.name });

/**
 * Form of a pricing exception. A new rule targets a brand or a perfume chosen with a search; an existing rule keeps its
 * target and changes its action, value and dates. Proposing it asks for the preview.
 */
@Component({
  selector: 'app-pricing-rule-form',
  imports: [
    ButtonComponent,
    ErrorSummaryComponent,
    NumberFieldComponent,
    SelectFieldComponent,
    TextFieldComponent,
  ],
  templateUrl: './pricing-rule-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingRuleFormComponent {
  /** Rule to change, or null to create one. */
  readonly rule = input<PricingRule | null>(null);
  /** Perfumes a new rule can target. */
  readonly products = input<readonly AdminProduct[]>([]);
  /** Brands a new rule can target. */
  readonly brands = input<readonly AdminBrand[]>([]);
  /** Perfume chosen beforehand, as from "Crear regla para este perfume". */
  readonly preselectedProductId = input<string | null>(null);
  /** Errors the API found in the last proposal. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** Whether the page waits for the API. */
  readonly isBusy = input(false);
  /** The administrator wants to see what the rule would do to the prices. */
  readonly previewRequested = output<PricingChange>();
  /** The administrator gave up on the form. */
  readonly cancelled = output();

  protected readonly actionOptions: SelectOption[] = Object.entries(priceActionLabels).map(
    ([value, label]) => ({
      value,
      label,
    }),
  );
  protected readonly scopeOptions: SelectOption[] = Object.entries(ruleScopeLabels).map(
    ([value, label]) => ({ value, label }),
  );
  protected readonly isEditing = computed(() => this.rule() !== null);
  protected readonly scope = signal<PricingRuleScope>(defaultScope);
  protected readonly targetId = linkedSignal(() => this.preselectedProductId());
  protected readonly targetSearch = signal('');
  protected readonly action = linkedSignal<PriceAction>(
    () => this.rule()?.action ?? defaultRuleAction,
  );
  protected readonly value = linkedSignal<number | null>(() => this.rule()?.value ?? null);
  protected readonly startDate = linkedSignal(() => startDateText(this.rule()?.startsAt ?? null));
  protected readonly endDate = linkedSignal(() => endDateText(this.rule()?.endsAt ?? null));
  private readonly localErrors = signal<readonly ErrorMessage[]>([]);
  protected readonly shownErrors = computed(() =>
    this.localErrors().length > 0 ? this.localErrors() : this.errors(),
  );

  protected readonly texts = computed(() => ruleTargetTexts[this.scope()]);
  private readonly targets = computed<readonly RuleTarget[]>(() =>
    this.scope() === 'Brand' ? this.brands().map(brandTarget) : this.products().map(productTarget),
  );
  protected readonly selectedTarget = computed(
    () => this.targets().find((target) => target.id === this.targetId()) ?? null,
  );
  protected readonly targetMatches = computed(() => {
    const search = searchableText(this.targetSearch());
    if (search === '') {
      return [];
    }
    return this.targets()
      .filter((target) => searchableText(target.label).includes(search))
      .slice(0, maxTargetMatches);
  });
  protected readonly targetLabel = computed(() => {
    const rule = this.rule();
    return rule ? `${ruleScopeLabels[rule.scope]}: ${rule.targetName}` : '';
  });
  protected readonly valuePrefix = computed(() =>
    this.action() === 'AddPercent' ? undefined : '$',
  );
  protected readonly valueSuffix = computed(() =>
    this.action() === 'AddPercent' ? '%' : undefined,
  );
  protected readonly hasTargetMatches = computed(() => this.targetMatches().length > 0);
  protected readonly hasNoMatches = computed(
    () => searchableText(this.targetSearch()) !== '' && this.targetMatches().length === 0,
  );

  protected chooseScope(value: string): void {
    if (!isRuleScope(value) || value === this.scope()) {
      return;
    }
    this.scope.set(value);
    this.targetId.set(null);
    this.targetSearch.set('');
  }

  protected chooseTarget(target: RuleTarget): void {
    this.targetId.set(target.id);
    this.targetSearch.set('');
  }

  protected changeTarget(): void {
    this.targetId.set(null);
  }

  protected chooseAction(value: string): void {
    if (isPriceAction(value)) {
      this.action.set(value);
    }
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const errors = this.checkFields();
    this.localErrors.set(errors);
    const value = this.value();
    if (errors.length > 0 || value === null) {
      return;
    }
    const startsAt = this.startDate() ? startsAtOf(this.startDate()) : null;
    const endsAt = this.endDate() ? endsAtOf(this.endDate()) : null;
    const rule = this.rule();
    const change: PricingChange = rule
      ? {
          kind: 'ruleChange',
          ruleId: rule.id,
          change: { action: this.action(), value, startsAt, endsAt, showAsOffer: rule.showAsOffer },
        }
      : {
          kind: 'newRule',
          rule: {
            scope: this.scope(),
            targetId: this.targetId() ?? '',
            action: this.action(),
            value,
            startsAt,
            endsAt,
            showAsOffer: false,
          },
        };
    this.previewRequested.emit(change);
  }

  private checkFields(): ErrorMessage[] {
    const messages: string[] = [];
    if (!this.isEditing() && !this.targetId()) {
      messages.push(messageForCode('RuleTargetRequired'));
    }
    if (this.value() === null) {
      messages.push(formMessages.requiredValue);
    }
    const start = this.startDate() ? startOfDay(this.startDate()) : undefined;
    const end = this.endDate() ? startOfDay(this.endDate()) : undefined;
    if (start === null || end === null) {
      messages.push(formMessages.invalidDate);
    } else if (start && end && end < start) {
      messages.push(messageForCode('EndsNotAfterStart'));
    }
    return messages.map((message) => ({ code: null, message, position: null }));
  }
}
