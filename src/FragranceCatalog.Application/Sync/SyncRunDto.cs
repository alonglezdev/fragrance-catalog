using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Sync;

/// <summary>One sync in the admin history list.</summary>
/// <param name="Id">Identifier of the run.</param>
/// <param name="StartedAt">UTC start.</param>
/// <param name="FinishedAt">UTC end, or null while it is running.</param>
/// <param name="Trigger">Whether it was scheduled or started by hand.</param>
/// <param name="Status">Running, succeeded or failed.</param>
/// <param name="CreatedCount">Products imported for the first time.</param>
/// <param name="PriceChangedCount">Products whose supplier price changed.</param>
/// <param name="DiscontinuedCount">Products marked as discontinued.</param>
/// <param name="ReactivatedCount">Discontinued products that came back.</param>
/// <param name="ErrorCount">Pages or steps that failed.</param>
public sealed record SyncRunDto(
    Guid Id,
    DateTimeOffset StartedAt,
    DateTimeOffset? FinishedAt,
    SyncTrigger Trigger,
    SyncStatus Status,
    int CreatedCount,
    int PriceChangedCount,
    int DiscontinuedCount,
    int ReactivatedCount,
    int ErrorCount)
{
    /// <summary>Copies the run.</summary>
    /// <param name="run">The run.</param>
    public static SyncRunDto From(SyncRun run)
    {
        ArgumentNullException.ThrowIfNull(run);

        return new SyncRunDto(
            run.Id,
            run.StartedAt,
            run.FinishedAt,
            run.Trigger,
            run.Status,
            run.CreatedCount,
            run.PriceChangedCount,
            run.DiscontinuedCount,
            run.ReactivatedCount,
            run.ErrorCount);
    }
}
