using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Sync;

/// <summary>The sync in progress as the admin panel shows it, for example in a progress bar. A queued sync carries only its status.</summary>
/// <param name="Status">Queued or running.</param>
/// <param name="RunId">Run to open in the history, or null while queued.</param>
/// <param name="Stage">Step the run is in, or null while queued.</param>
/// <param name="TotalProductCount">Product pages the supplier lists, or null until the sitemap is read.</param>
/// <param name="ProcessedProductCount">Product pages handled so far, or null while queued.</param>
/// <param name="ErrorCount">Pages or steps that failed so far, or null while queued.</param>
/// <param name="PercentComplete">Share of product pages handled, or null until the sitemap is read.</param>
/// <param name="StartedAt">UTC start of the run, or null while queued.</param>
/// <param name="EstimatedRemainingSeconds">Seconds the remaining downloads should take, or null without a reliable pace.</param>
public sealed record CurrentSyncDto(
    CurrentSyncStatus Status,
    Guid? RunId,
    SyncStage? Stage,
    int? TotalProductCount,
    int? ProcessedProductCount,
    int? ErrorCount,
    decimal? PercentComplete,
    DateTimeOffset? StartedAt,
    int? EstimatedRemainingSeconds)
{
    /// <summary>A sync waiting for the job server.</summary>
    public static CurrentSyncDto Queued() => new(CurrentSyncStatus.Queued, null, null, null, null, null, null, null, null);

    /// <summary>A sync at work, with its progress measured now.</summary>
    /// <param name="run">The running run.</param>
    /// <param name="estimate">Its progress and remaining time.</param>
    public static CurrentSyncDto Running(SyncRun run, SyncProgressEstimate estimate)
    {
        ArgumentNullException.ThrowIfNull(run);
        ArgumentNullException.ThrowIfNull(estimate);

        return new CurrentSyncDto(
            CurrentSyncStatus.Running,
            run.Id,
            run.Stage,
            run.TotalProductCount,
            run.ProcessedProductCount,
            run.ErrorCount,
            estimate.PercentComplete,
            run.StartedAt,
            estimate.EstimatedRemainingSeconds);
    }
}
