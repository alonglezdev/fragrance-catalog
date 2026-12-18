using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Alerts;

/// <summary>Which alert to mark as reviewed: the perfume and the kind of alert.</summary>
/// <param name="ProductId">Perfume of the alert.</param>
/// <param name="Kind">Low profit or cost change.</param>
public sealed record AlertKeyDto(Guid ProductId, PricingAlertKind Kind);
