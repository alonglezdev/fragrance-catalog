using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>A pricing alert nobody has reviewed yet, short as the summary lists it.</summary>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Kind">Low profit or cost change.</param>
/// <param name="Name">Name as the supplier wrote it, to search it in the product list.</param>
/// <param name="DisplayName">Name customers see.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the perfume.</param>
/// <param name="PieceCount">Number of pieces when it is a gift set, or null when it is a single bottle.</param>
/// <param name="Profit">Profit of the current price.</param>
/// <param name="ChangePercent">Signed change of the cost, only for a cost change.</param>
/// <param name="AppliedRuleType">What sets the price, so the summary links to the exception or to the product list.</param>
/// <param name="AppliedRuleId">Exception that sets the price, or null under the general profit.</param>
public sealed record UnreviewedAlertDto(
    Guid ProductId,
    PricingAlertKind Kind,
    string Name,
    string DisplayName,
    int? SizeMl,
    Gender Gender,
    int? PieceCount,
    decimal Profit,
    decimal? ChangePercent,
    AppliedRuleType AppliedRuleType,
    Guid? AppliedRuleId);
