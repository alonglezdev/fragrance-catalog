import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { AdminProduct, PriceAction, PricingRule } from '../../../../../core/api/api-models';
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
import { priceActionLabels, ruleScopeLabels } from '../../data-access/pricing-labels';
import {
  endDateText,
  endsAtOf,
  startDateText,
  startOfDay,
  startsAtOf,
} from '../../data-access/rule-dates';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';

const maxProductMatches = 8;
const defaultRuleAction: PriceAction = 'AddPercent';

const isPriceAction = (value: string): value is PriceAction =>
  Object.hasOwn(priceActionLabels, value);

const productLabel = (product: AdminProduct): string => `${product.brandName} ${product.name}`;

/**
 * Form of a pricing exception. A new rule targets a perfume chosen with a search; an existing rule keeps its target and
 * changes its action, value and dates. Proposing it asks for the preview.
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
  /** Name of the target of the rule being changed. */
  readonly targetName = input<string | null>(null);
  /** Perfumes a new rule can target. */
  readonly products = input<readonly AdminProduct[]>([]);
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
  protected readonly isEditing = computed(() => this.rule() !== null);
  protected readonly productId = linkedSignal(() => this.preselectedProductId());
  protected readonly productSearch = signal('');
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

  protected readonly selectedProduct = computed(
    () => this.products().find((product) => product.id === this.productId()) ?? null,
  );
  protected readonly productMatches = computed(() => {
    const search = searchableText(this.productSearch());
    if (search === '') {
      return [];
    }
    return this.products()
      .filter((product) => searchableText(productLabel(product)).includes(search))
      .slice(0, maxProductMatches);
  });
  protected readonly targetLabel = computed(() => {
    const rule = this.rule();
    return rule
      ? `${ruleScopeLabels[rule.scope]}: ${this.targetName() ?? ruleScopeLabels[rule.scope]}`
      : '';
  });
  protected readonly valuePrefix = computed(() =>
    this.action() === 'AddPercent' ? undefined : '$',
  );
  protected readonly valueSuffix = computed(() =>
    this.action() === 'AddPercent' ? '%' : undefined,
  );
  protected readonly hasProductMatches = computed(() => this.productMatches().length > 0);
  protected readonly hasNoMatches = computed(
    () => searchableText(this.productSearch()) !== '' && this.productMatches().length === 0,
  );

  protected productLabel(product: AdminProduct): string {
    return productLabel(product);
  }

  protected chooseProduct(product: AdminProduct): void {
    this.productId.set(product.id);
    this.productSearch.set('');
  }

  protected changeProduct(): void {
    this.productId.set(null);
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
          change: { action: this.action(), value, startsAt, endsAt },
        }
      : {
          kind: 'newRule',
          rule: {
            scope: 'Product',
            targetId: this.productId() ?? '',
            action: this.action(),
            value,
            startsAt,
            endsAt,
          },
        };
    this.previewRequested.emit(change);
  }

  private checkFields(): ErrorMessage[] {
    const messages: string[] = [];
    if (!this.isEditing() && !this.productId()) {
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
