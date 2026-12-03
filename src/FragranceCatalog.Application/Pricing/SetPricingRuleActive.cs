using FragranceCatalog.Application.Common;
using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

/// <summary>Switches a rule on or off without deleting it. Switching on is refused if its target already has an active rule.</summary>
/// <param name="store">Pricing data.</param>
/// <param name="reader">Names of the rule targets.</param>
public sealed class SetPricingRuleActive(IPricingStore store, IPricingReader reader)
{
    /// <summary>Changes whether the rule is active.</summary>
    /// <param name="ruleId">Rule to change.</param>
    /// <param name="isActive">Whether it should be active.</param>
    /// <param name="cancellationToken">Stops the operation.</param>
    public async Task<Result<PricingRuleDto>> ExecuteAsync(Guid ruleId, bool isActive, CancellationToken cancellationToken)
    {
        var rule = await store.FindRuleForUpdateAsync(ruleId, cancellationToken);
        var errors = await PricingRuleActivationChecks.FindErrorsAsync(store, rule, new PricingRuleActivation(ruleId, isActive), cancellationToken);
        if (rule is null || errors.Count > 0)
        {
            return Result.Failure<PricingRuleDto>(errors);
        }

        SetActiveState(rule, isActive);
        if (!await store.TrySaveRuleChangesAsync(cancellationToken))
        {
            return Result.Failure<PricingRuleDto>([PricingErrors.DuplicateRule(rule.TargetId)]);
        }

        return Result.Success(await PricingRuleDtos.FromAsync(reader, rule, cancellationToken));
    }

    private static void SetActiveState(PricingRule rule, bool isActive)
    {
        if (isActive)
        {
            rule.Activate();
            return;
        }

        rule.Deactivate();
    }
}
