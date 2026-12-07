import {
  AdminProduct,
  PriceAction,
  PricingPreview,
  PricingRule,
  PricingRuleScope,
} from '../../../../core/api/api-models';
import { PricingChange } from './pricing-change';
import { endsAtOf, startOfDay, startsAtOf } from './rule-dates';

/** An exception as the first step has it, with fields that may still be empty. */
export interface ExceptionDraft {
  /** Whether it targets a perfume or a brand. */
  readonly scope: PricingRuleScope;
  /** Id of the perfume or brand, or null until one is chosen. */
  readonly targetId: string | null;
  /** Name of the perfume or brand, or null until one is chosen. */
  readonly targetName: string | null;
  /** How it sets the price. */
  readonly action: PriceAction;
  /** Amount, percent or price, or null while empty. */
  readonly value: number | null;
  /** First day, as a date field gives it, or empty from today. */
  readonly startDate: string;
  /** Last day, included, as a date field gives it, or empty until it is paused. */
  readonly endDate: string;
  /** Whether customers see it as an offer. */
  readonly showAsOffer: boolean;
}

/** The perfume the first step uses as an example, with its price today and what the change would make it. */
export interface ExceptionExample {
  /** Brand and name of the perfume. */
  readonly productName: string;
  /** What the perfume costs. */
  readonly cost: number;
  /** What it sells for today. */
  readonly todayPrice: number;
  /** What it would sell for with the exception, from the API, or null while it is not known. */
  readonly newPrice: number | null;
  /** Crossed-out price customers would see with the exception, from the API; null while not known or when it is no offer. */
  readonly compareAtPrice: number | null;
  /** Whether the new price is on its way. */
  readonly isLoading: boolean;
  /** Whether the API rejected the exception as written, so there is no new price. */
  readonly hasError: boolean;
}

const hasValidDates = (draft: ExceptionDraft): boolean => {
  const start = draft.startDate ? startOfDay(draft.startDate) : undefined;
  const end = draft.endDate ? startOfDay(draft.endDate) : undefined;
  if (start === null || end === null) {
    return false;
  }
  return !(start && end && end < start);
};

/**
 * The change the draft proposes: a new exception, or the edit of an existing one, whose target never changes. Null
 * while a field the API needs is empty or a date is wrong.
 */
export function changeOfDraft(
  draft: ExceptionDraft,
  rule: PricingRule | null,
): PricingChange | null {
  const { value } = draft;
  if (value === null || !hasValidDates(draft)) {
    return null;
  }
  const terms = {
    action: draft.action,
    value,
    startsAt: draft.startDate ? startsAtOf(draft.startDate) : null,
    endsAt: draft.endDate ? endsAtOf(draft.endDate) : null,
    showAsOffer: draft.showAsOffer,
  };
  if (rule) {
    return { kind: 'ruleChange', rule, change: terms };
  }
  if (draft.targetId === null || draft.targetName === null) {
    return null;
  }
  return {
    kind: 'newRule',
    rule: { scope: draft.scope, targetId: draft.targetId, ...terms },
    targetName: draft.targetName,
  };
}

const isShownInCatalog = (product: AdminProduct): boolean =>
  product.isAvailable && !product.isHidden && !product.isDiscontinued;

/**
 * The perfume the example uses: the chosen perfume, or a perfume of the chosen brand whose price the brand exception
 * would set (one with its own exception keeps it), preferring one customers can see.
 */
export function exampleProductOf(
  draft: Pick<ExceptionDraft, 'scope' | 'targetId'>,
  products: readonly AdminProduct[],
): AdminProduct | null {
  if (draft.scope === 'Product') {
    return products.find((product) => product.id === draft.targetId) ?? null;
  }
  const brandProducts = products.filter(
    (product) => product.brandId === draft.targetId && product.appliedRuleType !== 'ProductRule',
  );
  return brandProducts.find(isShownInCatalog) ?? brandProducts[0] ?? null;
}

/**
 * The crossed-out price of a perfume after a change, as the API previewed it: the one of today when the change does
 * not touch the perfume, or null when no offer would apply.
 */
export function previewedCompareAtPrice(
  preview: PricingPreview | undefined,
  product: AdminProduct,
): number | null {
  if (!preview) {
    return null;
  }
  const change = preview.changes.find((item) => item.productId === product.id);
  return change ? change.proposedCompareAtPrice : product.compareAtPrice;
}

/** The price of a perfume after a change, as the API previewed it: the same as today when it is not in the list. */
export function previewedPrice(
  preview: PricingPreview | undefined,
  product: AdminProduct,
): number | null {
  if (!preview) {
    return null;
  }
  return (
    preview.changes.find((change) => change.productId === product.id)?.proposedPrice ??
    product.salePrice
  );
}
