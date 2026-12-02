using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Sync;

/// <summary>
/// Decides when the progress of a running sync is written to the database. A stage change is saved at once; product-by-product
/// progress is saved at most every <see cref="MinimumSecondsBetweenSaves"/> seconds, so a sync of hundreds of pages does not write
/// a row per page. One instance serves one sync.
/// </summary>
/// <param name="store">Saves the run.</param>
/// <param name="timeProvider">Clock that spaces the saves.</param>
public sealed class SyncProgressReporter(ICatalogSyncStore store, TimeProvider timeProvider)
{
    /// <summary>Shortest time between two saves of product-by-product progress.</summary>
    public const int MinimumSecondsBetweenSaves = 5;

    private static readonly TimeSpan _minimumIntervalBetweenSaves = TimeSpan.FromSeconds(MinimumSecondsBetweenSaves);

    private DateTimeOffset? _lastSavedAt;

    /// <summary>Saves the run now; used when it moves to another stage.</summary>
    /// <param name="run">The running run.</param>
    /// <param name="cancellationToken">Stops the sync.</param>
    public Task SaveStageChangeAsync(SyncRun run, CancellationToken cancellationToken) => SaveAsync(run, cancellationToken);

    /// <summary>Saves the run only if the last save is old enough.</summary>
    /// <param name="run">The running run.</param>
    /// <param name="cancellationToken">Stops the sync.</param>
    public Task SaveProgressIfDueAsync(SyncRun run, CancellationToken cancellationToken)
    {
        var isDue = _lastSavedAt is not { } lastSavedAt || timeProvider.GetUtcNow() - lastSavedAt >= _minimumIntervalBetweenSaves;
        return isDue ? SaveAsync(run, cancellationToken) : Task.CompletedTask;
    }

    private async Task SaveAsync(SyncRun run, CancellationToken cancellationToken)
    {
        await store.SaveProgressAsync(run, cancellationToken);
        _lastSavedAt = timeProvider.GetUtcNow();
    }
}
