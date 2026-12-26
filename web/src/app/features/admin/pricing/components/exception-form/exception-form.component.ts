import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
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
import { FieldCodes, fieldError, formLevelErrors } from '../../../../../core/errors/field-errors';
import {
  RuleTarget,
  targetPerfumeOf,
  targetText,
} from '../../../../../core/price-source/rule-target';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { CheckboxComponent } from '../../../../../shared/ui/checkbox/checkbox.component';
import { ChoiceGroupComponent } from '../../../../../shared/ui/choice-group/choice-group.component';
import { NumberFieldComponent } from '../../../../../shared/ui/number-field/number-field.component';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { SkeletonComponent } from '../../../../../shared/ui/skeleton/skeleton.component';
import { TextActionDirective } from '../../../../../shared/ui/text-action/text-action.directive';
import { TextFieldComponent } from '../../../../../shared/ui/text-field/text-field.component';
import { PricePipe } from '../../../../../shared/util/price.pipe';
import { ExceptionDraft, ExceptionExample } from '../../data-access/exception-draft';
import {
  exampleTexts,
  offerHints,
  perfumeChoices,
  priceActionChoices,
  priceValueLabels,
  scopeChoices,
  scopeLabels,
  targetSearchTexts,
} from '../../data-access/pricing-labels';
import { endDateText, startDateText, startOfDay } from '../../data-access/rule-dates';
import { ErrorSummaryComponent } from '../error-summary/error-summary.component';
import { PricingActionBarComponent } from '../pricing-action-bar/pricing-action-bar.component';
import { SearchTarget, TargetSearchComponent } from '../target-search/target-search.component';
import { focusFirstError } from '../../../../../shared/util/focus-first-error';

type ExceptionField = 'target' | 'value' | 'dates';

const exceptionFieldCodes: FieldCodes<ExceptionField> = {
  target: [
    'RuleTargetRequired',
    'BrandNotFound',
    'ProductNotFound',
    'DuplicateActiveRule',
    'UnknownRuleScope',
    'PricingRuleNotFound',
  ],
  value: ['NegativeAmount', 'PercentOutOfRange', 'FixedPriceNotAboveZero', 'UnknownPriceAction'],
  dates: ['EndsNotAfterStart'],
};

const defaultScope: PricingRuleScope = 'Product';
const defaultAction: PriceAction = 'AddAmount';

const isScope = (value: string): value is PricingRuleScope => Object.hasOwn(scopeLabels, value);
const isPriceAction = (value: string): value is PriceAction =>
  Object.hasOwn(priceValueLabels, value);

const brandTarget = (brand: AdminBrand): SearchTarget => ({
  id: brand.id,
  label: brand.name,
  perfume: null,
  brandName: null,
  imageUrl: null,
});

const ruleTargetOf = (target: SearchTarget | null): RuleTarget | null =>
  target && {
    targetName: target.perfume?.displayName ?? target.label,
    targetSizeMl: target.perfume?.sizeMl ?? null,
    targetGender: target.perfume?.gender ?? null,
    targetPieceCount: target.perfume?.pieceCount ?? null,
  };

/**
 * First step of an exception: what it is for, how it sets the price, an example perfume, the offer and the dates. The
 * example comes from outside (from the API); this form only reports the draft as it changes and asks for the review
 * when the fields are complete. An existing exception keeps its target.
 */
@Component({
  selector: 'app-exception-form',
  imports: [
    BadgeComponent,
    ButtonComponent,
    CheckboxComponent,
    ChoiceGroupComponent,
    ErrorSummaryComponent,
    NumberFieldComponent,
    PricePipe,
    PricingActionBarComponent,
    ProductNameComponent,
    SkeletonComponent,
    TargetSearchComponent,
    TextActionDirective,
    TextFieldComponent,
  ],
  templateUrl: './exception-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExceptionFormComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  /** Exception to edit, or null to create one. */
  readonly rule = input<PricingRule | null>(null);
  /** Perfumes an exception can target. */
  readonly products = input<readonly AdminProduct[]>([]);
  /** Brands an exception can target. */
  readonly brands = input<readonly AdminBrand[]>([]);
  /** Perfume chosen beforehand, as from "Crear excepción" in Productos. */
  readonly preselectedProductId = input<string | null>(null);
  /** Errors the API found in the last proposal. */
  readonly errors = input<readonly ErrorMessage[]>([]);
  /** The example perfume with its prices, or null when there is none to show. */
  readonly example = input<ExceptionExample | null>(null);
  /** Whether some perfume would be shown as an offer, from the API; null while that is not known. */
  readonly isOfferAvailable = input<boolean | null>(null);
  /** Whether the screen waits for the API. */
  readonly isBusy = input(false);
  /** The administrator wants to see what the exception changes. */
  readonly nextRequested = output<ExceptionDraft>();

  protected readonly scopeChoices = scopeChoices;
  protected readonly actionChoices = priceActionChoices;
  protected readonly isEditing = computed(() => this.rule() !== null);
  protected readonly scope = linkedSignal<string>(() => this.rule()?.scope ?? defaultScope);
  private readonly chosenTargetId = linkedSignal<string | null>(
    () => this.rule()?.targetId ?? this.preselectedProductId(),
  );
  protected readonly action = linkedSignal<string>(() => this.rule()?.action ?? defaultAction);
  protected readonly value = linkedSignal<number | null>(() => this.rule()?.value ?? null);
  protected readonly startDate = linkedSignal(() => startDateText(this.rule()?.startsAt ?? null));
  protected readonly endDate = linkedSignal(() => endDateText(this.rule()?.endsAt ?? null));
  private readonly canShowAsOffer = linkedSignal<boolean | null, boolean>({
    source: this.isOfferAvailable,
    computation: (isAvailable, previous) => isAvailable ?? previous?.value ?? true,
  });
  protected readonly showAsOffer = linkedSignal<
    { readonly rule: PricingRule | null; readonly canShow: boolean },
    boolean
  >({
    source: () => ({ rule: this.rule(), canShow: this.canShowAsOffer() }),
    computation: ({ rule, canShow }, previous) => {
      if (!canShow) {
        return false;
      }
      const isSameRule = previous !== undefined && previous.source.rule === rule;
      return isSameRule ? previous.value : (rule?.showAsOffer ?? false);
    },
  });
  protected readonly isOfferDisabled = computed(() => !this.canShowAsOffer());
  protected readonly offerHint = computed(() =>
    this.canShowAsOffer() ? offerHints.available : offerHints.unavailable,
  );
  private readonly localErrors = signal<Partial<Record<ExceptionField, string>>>({});

  private readonly chosenScope = computed<PricingRuleScope>(() => {
    const scope = this.scope();
    return isScope(scope) ? scope : defaultScope;
  });
  private readonly chosenAction = computed<PriceAction>(() => {
    const action = this.action();
    return isPriceAction(action) ? action : defaultAction;
  });
  protected readonly searchTexts = computed(() => targetSearchTexts[this.chosenScope()]);
  protected readonly targets = computed<readonly SearchTarget[]>(() =>
    this.chosenScope() === 'Brand'
      ? this.brands().map(brandTarget)
      : perfumeChoices(this.products()),
  );
  protected readonly chosenTarget = computed<SearchTarget | null>(() => {
    const rule = this.rule();
    if (rule) {
      const product = this.products().find((candidate) => candidate.id === rule.targetId);
      return {
        id: rule.targetId,
        label: targetText(rule),
        perfume: targetPerfumeOf(rule),
        brandName: product?.brandName ?? null,
        imageUrl: product?.mainImageUrl ?? null,
      };
    }
    return this.targets().find((target) => target.id === this.chosenTargetId()) ?? null;
  });
  protected readonly isBrand = computed(() => this.chosenScope() === 'Brand');
  protected readonly valueLabel = computed(() => priceValueLabels[this.chosenAction()]);
  protected readonly valuePrefix = computed(() =>
    this.chosenAction() === 'AddPercent' ? undefined : '$',
  );
  protected readonly valueSuffix = computed(() =>
    this.chosenAction() === 'AddPercent' ? '%' : undefined,
  );
  protected readonly draft = computed<ExceptionDraft>(() => ({
    scope: this.chosenScope(),
    targetId: this.chosenTarget()?.id ?? null,
    target: ruleTargetOf(this.chosenTarget()),
    action: this.chosenAction(),
    value: this.value(),
    startDate: this.startDate(),
    endDate: this.endDate(),
    showAsOffer: this.showAsOffer(),
  }));
  /** The exception as it is written now, every time a field changes, so the screen can ask for its example. */
  readonly draftChange = outputFromObservable(toObservable(this.draft));
  private readonly isDirty = computed(() => {
    const rule = this.rule();
    const savedShowAsOffer = this.canShowAsOffer() && (rule?.showAsOffer ?? false);
    return (
      this.scope() !== (rule?.scope ?? defaultScope) ||
      this.chosenTargetId() !== (rule?.targetId ?? this.preselectedProductId()) ||
      this.action() !== (rule?.action ?? defaultAction) ||
      this.value() !== (rule?.value ?? null) ||
      this.startDate() !== startDateText(rule?.startsAt ?? null) ||
      this.endDate() !== endDateText(rule?.endsAt ?? null) ||
      this.showAsOffer() !== savedShowAsOffer
    );
  });
  /** Whether the exception differs from the saved one, or from an empty one when creating, every time that changes. */
  readonly dirtyChange = outputFromObservable(toObservable(this.isDirty));

  protected readonly topErrors = computed(() =>
    formLevelErrors(this.errors(), exceptionFieldCodes),
  );
  protected readonly exampleTexts = exampleTexts;
  protected readonly offerExample = computed(() =>
    this.showAsOffer() && this.isOfferLower() ? this.example() : null,
  );
  protected readonly isBrandWithoutExample = computed(
    () =>
      this.isBrand() &&
      this.chosenTarget() !== null &&
      this.products().length > 0 &&
      this.example() === null,
  );
  protected readonly isOfferLower = computed(() => {
    const example = this.example();
    return (
      example !== null &&
      example.newPrice !== null &&
      example.compareAtPrice !== null &&
      example.newPrice < example.compareAtPrice
    );
  });

  constructor() {
    effect(() => {
      if (this.errors().length > 0) {
        this.showFirstError();
      }
    });
  }

  protected errorOf(field: ExceptionField): string | null {
    return this.localErrors()[field] ?? fieldError(this.errors(), exceptionFieldCodes, field);
  }

  protected chooseScope(scope: string): void {
    if (scope === this.scope()) {
      return;
    }
    this.scope.set(scope);
    this.chosenTargetId.set(null);
  }

  protected chooseTarget(target: SearchTarget): void {
    this.chosenTargetId.set(target.id);
  }

  protected changeTarget(): void {
    this.chosenTargetId.set(null);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const errors = this.checkFields();
    this.localErrors.set(errors);
    if (Object.keys(errors).length > 0) {
      this.showFirstError();
      return;
    }
    this.nextRequested.emit(this.draft());
  }

  private checkFields(): Partial<Record<ExceptionField, string>> {
    const draft = this.draft();
    const errors: Partial<Record<ExceptionField, string>> = {};
    if (draft.targetId === null) {
      errors.target = messageForCode('RuleTargetRequired');
    }
    if (draft.value === null) {
      errors.value = formMessages.requiredValue;
    }
    const start = draft.startDate ? startOfDay(draft.startDate) : undefined;
    const end = draft.endDate ? startOfDay(draft.endDate) : undefined;
    if (start === null || end === null) {
      errors.dates = formMessages.invalidDate;
    } else if (start && end && end < start) {
      errors.dates = messageForCode('EndsNotAfterStart');
    }
    return errors;
  }

  private showFirstError(): void {
    afterNextRender(() => focusFirstError(this.host.nativeElement), { injector: this.injector });
  }
}
