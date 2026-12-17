using FragranceCatalog.Domain.Sync;
using Microsoft.Extensions.Logging;

namespace FragranceCatalog.Application.Sync;

/// <summary>
/// Closes as failed every run still marked as running, recording that it was interrupted.
/// It assumes a single API instance hosting the only job server: when no sync can be running, as right before the job server starts
/// or right before a new sync begins, a running row can only be left over from a sync that stopped without closing it, such as one cut by a restart.
/// With more than one instance this would close syncs that are still alive.
/// An interrupted sync does not resume: when the API starts, the job behind it is deleted too, while syncs still waiting in the queue run normally.
/// </summary>
/// <param name="store">Catalog sync data.</param>
/// <param name="timeProvider">Clock of the closing instant.</param>
/// <param name="logger">Records each run it closes.</param>
public sealed class CloseInterruptedSyncRuns(ICatalogSyncStore store, TimeProvider timeProvider, ILogger<CloseInterruptedSyncRuns> logger)
{
    /// <summary>Location recorded on errors that are about the sync as a whole rather than one supplier page.</summary>
    public const string SyncErrorLocation = "sync";

    /// <summary>Message recorded on a run that was closed because it was interrupted.</summary>
    public const string InterruptedMessage = "The sync was interrupted before it finished.";

    /// <summary>Closes the leftover runs; only call it when no sync can be running.</summary>
    /// <param name="cancellationToken">Stops the operation.</param>
    /// <returns>How many runs were closed.</returns>
    public async Task<int> ExecuteAsync(CancellationToken cancellationToken)
    {
        var interruptedRuns = await store.GetRunningRunsAsync(cancellationToken);
        foreach (var interruptedRun in interruptedRuns)
        {
            interruptedRun.RecordError(SyncErrorKind.Interrupted, SyncErrorLocation, InterruptedMessage);
            interruptedRun.Fail(SyncFailureReason.Interrupted, timeProvider.GetUtcNow());
            await store.SaveFailedRunAsync(interruptedRun, cancellationToken);
            logger.InterruptedRunClosed(interruptedRun.Id, interruptedRun.StartedAt);
        }

        return interruptedRuns.Count;
    }
}
