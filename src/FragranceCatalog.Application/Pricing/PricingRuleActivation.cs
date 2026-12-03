namespace FragranceCatalog.Application.Pricing;

/// <summary>Switching an existing rule on or off, without changing what it does.</summary>
/// <param name="RuleId">Rule to switch.</param>
/// <param name="IsActive">Whether it should be active.</param>
public sealed record PricingRuleActivation(Guid RuleId, bool IsActive);
