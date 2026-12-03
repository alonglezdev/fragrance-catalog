import {
  NewPricingRule,
  PriceRangeDefinition,
  PricingPreviewRequest,
  PricingRule,
  PricingRuleChangeRequest,
  PricingSettingsValues,
} from '../../../../core/api/api-models';

/**
 * A change that moves public prices. Every one goes through the preview before it is saved, so this is what the
 * preview shows and what confirming saves.
 */
export type PricingChange =
  | { readonly kind: 'settings'; readonly settings: PricingSettingsValues }
  | { readonly kind: 'ranges'; readonly ranges: readonly PriceRangeDefinition[] }
  | { readonly kind: 'newRule'; readonly rule: NewPricingRule }
  | {
      readonly kind: 'ruleChange';
      readonly ruleId: string;
      readonly change: PricingRuleChangeRequest;
    }
  | { readonly kind: 'activateRule'; readonly rule: PricingRule }
  | { readonly kind: 'deactivateRule'; readonly rule: PricingRule; readonly now: Date };

/** Which form a change came from, so its errors are shown there. */
export type PricingChangeSource = 'settings' | 'ranges' | 'rule';

/** The form that proposed a change. */
export function sourceOf(change: PricingChange): PricingChangeSource {
  switch (change.kind) {
    case 'settings':
      return 'settings';
    case 'ranges':
      return 'ranges';
    default:
      return 'rule';
  }
}

/**
 * The preview request for a change. The preview has no "switch a rule on or off", so switching on is previewed as
 * creating the same rule, and switching off as the same rule ending now.
 */
export function previewRequestOf(change: PricingChange): PricingPreviewRequest {
  switch (change.kind) {
    case 'settings':
      return { settings: change.settings };
    case 'ranges':
      return { ranges: [...change.ranges] };
    case 'newRule':
      return { newRule: change.rule };
    case 'ruleChange':
      return { ruleChange: { ruleId: change.ruleId, ...change.change } };
    case 'activateRule':
      return { newRule: ruleDefinitionOf(change.rule) };
    case 'deactivateRule':
      return {
        ruleChange: {
          ruleId: change.rule.id,
          action: change.rule.action,
          value: change.rule.value,
          startsAt: null,
          endsAt: change.now.toISOString(),
        },
      };
  }
}

function ruleDefinitionOf(rule: PricingRule): NewPricingRule {
  return {
    scope: rule.scope,
    targetId: rule.targetId,
    action: rule.action,
    value: rule.value,
    startsAt: rule.startsAt,
    endsAt: rule.endsAt,
  };
}
