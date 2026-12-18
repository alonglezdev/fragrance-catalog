namespace FragranceCatalog.Application.Alerts;

/// <summary>Alerts the administrator already looked at, one or all of them at once.</summary>
/// <param name="Alerts">The alerts to mark as reviewed.</param>
public sealed record AlertReviewRequest(IReadOnlyList<AlertKeyDto> Alerts);
