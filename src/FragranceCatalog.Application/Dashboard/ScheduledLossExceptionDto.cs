using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>An exception that has not started yet and will sell perfumes below their cost when it does.</summary>
/// <param name="RuleId">Identifier of the exception.</param>
/// <param name="Scope">Whether it covers a brand or one perfume.</param>
/// <param name="TargetName">Name of the brand or perfume.</param>
/// <param name="StartsAt">Instant it starts.</param>
/// <param name="LossProductCount">Perfumes it will sell below their cost, priced with today's cost.</param>
public sealed record ScheduledLossExceptionDto(
    Guid RuleId,
    PricingRuleScope Scope,
    string TargetName,
    DateTimeOffset StartsAt,
    int LossProductCount);
