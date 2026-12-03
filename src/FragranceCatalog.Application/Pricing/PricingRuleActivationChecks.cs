using FragranceCatalog.Application.Common;
using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

/// <summary>What switching a rule on or off must pass, shared by doing it and previewing it so both reject the same requests.</summary>
internal static class PricingRuleActivationChecks
{
    public static async Task<List<Error>> FindErrorsAsync(IPricingStore store, PricingRule? rule, PricingRuleActivation activation, CancellationToken cancellationToken)
    {
        if (rule is null)
        {
            return [PricingErrors.RuleNotFound(activation.RuleId)];
        }

        if (activation.IsActive && await store.HasOtherActiveRuleAsync(rule.Scope, rule.TargetId, rule.Id, cancellationToken))
        {
            return [PricingErrors.DuplicateRule(rule.TargetId)];
        }

        return [];
    }
}
