using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>An exception in effect today that stops soon.</summary>
/// <param name="RuleId">Identifier of the exception.</param>
/// <param name="Scope">Whether it covers a brand or one perfume.</param>
/// <param name="TargetName">Name of the brand or perfume.</param>
/// <param name="EndsAt">Instant it stops: midnight after its last day.</param>
public sealed record EndingExceptionDto(Guid RuleId, PricingRuleScope Scope, string TargetName, DateTimeOffset EndsAt);
