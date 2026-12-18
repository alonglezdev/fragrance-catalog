using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>A pricing alert nobody has reviewed yet, short as the summary lists it.</summary>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Kind">Low profit or cost change.</param>
/// <param name="DisplayName">Name customers see.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Profit">Profit of the current price.</param>
/// <param name="ChangePercent">Signed change of the cost, only for a cost change.</param>
public sealed record UnreviewedAlertDto(
    Guid ProductId,
    PricingAlertKind Kind,
    string DisplayName,
    int? SizeMl,
    decimal Profit,
    decimal? ChangePercent);
