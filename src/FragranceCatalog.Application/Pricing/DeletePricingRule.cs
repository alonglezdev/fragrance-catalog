using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Pricing;

/// <summary>
/// Deletes an exception for good, for rules the administrator no longer needs. Switching a rule off keeps it for later;
/// deleting it cannot be undone, so the panel previews which prices change first.
/// </summary>
/// <param name="store">Pricing data.</param>
public sealed class DeletePricingRule(IPricingStore store)
{
    /// <summary>Deletes the rule, or reports that it does not exist.</summary>
    /// <param name="ruleId">Rule to delete.</param>
    /// <param name="cancellationToken">Stops the operation.</param>
    public async Task<Result> ExecuteAsync(Guid ruleId, CancellationToken cancellationToken)
    {
        var rule = await store.FindRuleForUpdateAsync(ruleId, cancellationToken);
        if (rule is null)
        {
            return Result.Failure([PricingErrors.RuleNotFound(ruleId)]);
        }

        store.RemoveRule(rule);
        await store.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
