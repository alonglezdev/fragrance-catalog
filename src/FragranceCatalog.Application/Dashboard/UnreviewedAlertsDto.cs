namespace FragranceCatalog.Application.Dashboard;

/// <summary>
/// Alerts nobody has reviewed: the same count as the alert list and the navigation, and a few examples that leave out
/// the perfumes the summary already shows as losses.
/// </summary>
/// <param name="Count">Every pending alert.</param>
/// <param name="Examples">The first ones not shown among the losses.</param>
public sealed record UnreviewedAlertsDto(int Count, IReadOnlyList<UnreviewedAlertDto> Examples);
