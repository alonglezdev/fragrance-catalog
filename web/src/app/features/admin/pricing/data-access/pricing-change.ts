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
  | { readonly kind: 'deactivateRule'; readonly rule: PricingRule };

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

/** The preview request for a change. Switching a rule on or off is previewed as exactly that, by its id. */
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
      return { ruleActivation: { ruleId: change.rule.id, isActive: true } };
    case 'deactivateRule':
      return { ruleActivation: { ruleId: change.rule.id, isActive: false } };
  }
}
