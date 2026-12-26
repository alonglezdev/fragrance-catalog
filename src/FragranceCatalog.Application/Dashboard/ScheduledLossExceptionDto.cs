using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>An exception that has not started yet and will sell perfumes below their cost when it does.</summary>
/// <param name="RuleId">Identifier of the exception.</param>
/// <param name="Scope">Whether it covers a brand or one perfume.</param>
/// <param name="TargetName">Name of the brand, or name customers see of the perfume.</param>
/// <param name="TargetSizeMl">Bottle size of the targeted perfume; null for a brand or when unknown.</param>
/// <param name="TargetGender">Audience of the targeted perfume; null for a brand.</param>
/// <param name="TargetPieceCount">Number of pieces when the targeted perfume is a gift set; null for a single bottle or a brand.</param>
/// <param name="StartsAt">Instant it starts.</param>
/// <param name="LossProductCount">Perfumes it will sell below their cost, priced with today's cost.</param>
public sealed record ScheduledLossExceptionDto(
    Guid RuleId,
    PricingRuleScope Scope,
    string TargetName,
    int? TargetSizeMl,
    Gender? TargetGender,
    int? TargetPieceCount,
    DateTimeOffset StartsAt,
    int LossProductCount);
