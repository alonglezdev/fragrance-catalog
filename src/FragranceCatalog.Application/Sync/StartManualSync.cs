using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Sync;

/// <summary>
/// The "update now" button of the admin panel. A sync in progress, or one already queued and not started yet, makes it fail with a conflict
/// instead of queueing another sync, which would only wait for the current one and then read the whole supplier catalog again.
/// </summary>
/// <param name="history">Sync history, to see whether a sync is running.</param>
/// <param name="queue">Background job server, to see whether a sync is waiting and to queue the new one.</param>
public sealed class StartManualSync(ISyncHistoryStore history, ISyncJobQueue queue)
{
    /// <summary>Queues a manual sync unless one is already running or queued.</summary>
    /// <param name="cancellationToken">Stops the operation.</param>
    public async Task<Result> ExecuteAsync(CancellationToken cancellationToken)
    {
        if (await history.HasRunningRunAsync(cancellationToken) || queue.HasPendingSync())
        {
            return Result.Failure([SyncErrors.AlreadyRunning()]);
        }

        queue.EnqueueManualSync();
        return Result.Success();
    }
}
