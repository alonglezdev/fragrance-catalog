namespace FragranceCatalog.Application.Alerts;

/// <summary>How many alerts no administrator has reviewed, for the counter of the navigation.</summary>
/// <param name="PendingCount">Alerts still pending.</param>
public sealed record PendingAlertCountDto(int PendingCount);
