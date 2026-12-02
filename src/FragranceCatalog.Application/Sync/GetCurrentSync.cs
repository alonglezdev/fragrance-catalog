namespace FragranceCatalog.Application.Sync;

/// <summary>
/// What the panel polls while a sync works. A run marked as running wins; without one, a sync job still pending in the job server
/// is reported as queued, because between being queued and starting a sync has no run yet.
/// </summary>
/// <param name="history">Sync history.</param>
/// <param name="queue">Background job server.</param>
/// <param name="timeProvider">Instant the remaining time is measured at.</param>
public sealed class GetCurrentSync(ISyncHistoryStore history, ISyncJobQueue queue, TimeProvider timeProvider)
{
    /// <summary>Reads the sync in progress.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    /// <returns>The running or queued sync, or null when nothing is running or queued.</returns>
    public async Task<CurrentSyncDto?> ExecuteAsync(CancellationToken cancellationToken)
    {
        var runningRun = await history.FindRunningRunAsync(cancellationToken);
        if (runningRun is not null)
        {
            return CurrentSyncDto.Running(runningRun, SyncProgressEstimate.Of(runningRun, timeProvider.GetUtcNow()));
        }

        return queue.HasPendingSync() ? CurrentSyncDto.Queued() : null;
    }
}
