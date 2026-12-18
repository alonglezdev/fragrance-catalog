namespace FragranceCatalog.Application.Alerts;

/// <summary>Counts the alerts still pending, with the same rule as the alert list.</summary>
public sealed class CountPendingAlerts(PricingAlertFinder finder)
{
    /// <summary>Counts them.</summary>
    /// <param name="cancellationToken">Cancels the queries.</param>
    public async Task<PendingAlertCountDto> ExecuteAsync(CancellationToken cancellationToken) =>
        new((await finder.FindAsync(cancellationToken)).PendingCount);
}
