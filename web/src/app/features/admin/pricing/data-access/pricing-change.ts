import {
  GeneralPricingChange,
  NewPricingRule,
  PriceRangeDefinition,
  PricingPreviewRequest,
  PricingRule,
  PricingRuleChangeRequest,
  PricingSettingsValues,
} from '../../../../core/api/api-models';
import { RuleTarget } from '../../../../core/price-source/rule-target';

/**
 * A change that moves public prices. Every one goes through the review before it is saved, so this is what the review
 * shows and what saving it sends. New rules carry the name of their target, so the review can name it.
 */
export type PricingChange =
  | {
      readonly kind: 'general';
      readonly settings: PricingSettingsValues;
      readonly ranges: readonly PriceRangeDefinition[] | null;
    }
  | { readonly kind: 'newRule'; readonly rule: NewPricingRule; readonly target: RuleTarget }
  | {
      readonly kind: 'ruleChange';
      readonly rule: PricingRule;
      readonly change: PricingRuleChangeRequest;
    }
  | { readonly kind: 'pauseRule'; readonly rule: PricingRule }
  | { readonly kind: 'resumeRule'; readonly rule: PricingRule }
  | { readonly kind: 'removeRule'; readonly rule: PricingRule };

/** Kind of a pricing change. */
export type PricingChangeKind = PricingChange['kind'];

/** What an exception looks like once the change is saved, as the review describes it. */
export interface ExceptionSummary extends RuleTarget {
  /** Whether it targets a brand or a perfume. */
  readonly scope: PricingRule['scope'];
  /** Id of the brand or perfume. */
  readonly targetId: string;
  /** How it sets the price. */
  readonly action: PricingRule['action'];
  /** Amount, percent or price of the action. */
  readonly value: number;
  /** When it starts, or null from today. */
  readonly startsAt: string | null;
  /** When it stops, or null until it is paused. */
  readonly endsAt: string | null;
  /** Whether customers see it as an offer. */
  readonly showAsOffer: boolean;
}

/** Whether the change is the two-step flow of creating or editing an exception. */
export function isExceptionEdit(change: PricingChange): boolean {
  return change.kind === 'newRule' || change.kind === 'ruleChange';
}

/** The exception a change creates, edits, pauses, resumes or removes, as it will be; null for the general profit. */
export function exceptionOf(change: PricingChange): ExceptionSummary | null {
  switch (change.kind) {
    case 'general':
      return null;
    case 'newRule':
      return { ...change.rule, ...change.target };
    case 'ruleChange':
      return { ...change.rule, ...change.change };
    default:
      return change.rule;
  }
}

/** The general profit as the API saves and previews it; without ranges the current table stays. */
export function generalPricingChangeOf(
  change: Extract<PricingChange, { kind: 'general' }>,
): GeneralPricingChange {
  return change.ranges
    ? { settings: change.settings, ranges: [...change.ranges] }
    : { settings: change.settings };
}

/** The preview request for a change, so the API calculates every new price. */
export function previewRequestOf(change: PricingChange): PricingPreviewRequest {
  switch (change.kind) {
    case 'general':
      return generalPricingChangeOf(change);
    case 'newRule':
      return { newRule: change.rule };
    case 'ruleChange':
      return { ruleChange: { ruleId: change.rule.id, ...change.change } };
    case 'pauseRule':
      return { ruleActivation: { ruleId: change.rule.id, isActive: false } };
    case 'resumeRule':
      return { ruleActivation: { ruleId: change.rule.id, isActive: true } };
    case 'removeRule':
      return { ruleRemoval: { ruleId: change.rule.id } };
  }
}
