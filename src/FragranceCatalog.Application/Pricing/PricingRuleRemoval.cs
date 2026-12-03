namespace FragranceCatalog.Application.Pricing;

/// <summary>Deleting an existing rule, as proposed in a preview before deleting it for real.</summary>
/// <param name="RuleId">Rule to delete.</param>
public sealed record PricingRuleRemoval(Guid RuleId);
