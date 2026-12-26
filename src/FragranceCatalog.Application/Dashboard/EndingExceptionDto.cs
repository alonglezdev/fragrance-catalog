using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>An exception in effect today that stops soon.</summary>
/// <param name="RuleId">Identifier of the exception.</param>
/// <param name="Scope">Whether it covers a brand or one perfume.</param>
/// <param name="TargetName">Name of the brand, or name customers see of the perfume.</param>
/// <param name="TargetSizeMl">Bottle size of the targeted perfume; null for a brand or when unknown.</param>
/// <param name="TargetGender">Audience of the targeted perfume; null for a brand.</param>
/// <param name="TargetPieceCount">Number of pieces when the targeted perfume is a gift set; null for a single bottle or a brand.</param>
/// <param name="EndsAt">Instant it stops: midnight after its last day.</param>
public sealed record EndingExceptionDto(
    Guid RuleId,
    PricingRuleScope Scope,
    string TargetName,
    int? TargetSizeMl,
    Gender? TargetGender,
    int? TargetPieceCount,
    DateTimeOffset EndsAt);
