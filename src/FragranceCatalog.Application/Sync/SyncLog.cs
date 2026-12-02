using FragranceCatalog.Domain.Sync;
using Microsoft.Extensions.Logging;

namespace FragranceCatalog.Application.Sync;

/// <summary>Structured log entries of the supplier sync, so each run can be followed by its id in the logs.</summary>
internal static partial class SyncLog
{
    [LoggerMessage(Level = LogLevel.Information, Message = "Sync {RunId} started ({Trigger})")]
    public static partial void SyncStarted(this ILogger logger, Guid runId, SyncTrigger trigger);

    [LoggerMessage(Level = LogLevel.Information, Message = "Sync {RunId} found {ProductCount} product pages in the supplier catalog")]
    public static partial void SupplierCatalogListed(this ILogger logger, Guid runId, int productCount);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Sync {RunId} recorded an error for {Location}: {Reason}")]
    public static partial void SyncErrorRecorded(this ILogger logger, Guid runId, string location, string reason);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Sync {RunId} failed with {ErrorCount} errors out of {ProductCount} products, above the {FailureThresholdPercent}% threshold; nothing was changed")]
    public static partial void FailureThresholdExceeded(this ILogger logger, Guid runId, int errorCount, int productCount, int failureThresholdPercent);

    [LoggerMessage(Level = LogLevel.Information, Message = "Sync {RunId} succeeded in {DurationMs} ms: {CreatedCount} created, {PriceChangedCount} price changes, {DiscontinuedCount} discontinued, {ReactivatedCount} reactivated, {ErrorCount} errors")]
    public static partial void SyncSucceeded(
        this ILogger logger,
        Guid runId,
        double durationMs,
        int createdCount,
        int priceChangedCount,
        int discontinuedCount,
        int reactivatedCount,
        int errorCount);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Sync {RunId} failed in {DurationMs} ms with {ErrorCount} errors; nothing was changed")]
    public static partial void SyncFailed(this ILogger logger, Guid runId, double durationMs, int errorCount);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Sync {RunId} was cancelled; nothing was changed")]
    public static partial void SyncCancelled(this ILogger logger, Guid runId);

    [LoggerMessage(Level = LogLevel.Error, Message = "Sync {RunId} stopped on an unexpected error; nothing was changed")]
    public static partial void SyncCrashed(this ILogger logger, Exception exception, Guid runId);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Sync run {RunId}, started at {StartedAt}, was still running and was closed as interrupted")]
    public static partial void InterruptedRunClosed(this ILogger logger, Guid runId, DateTimeOffset startedAt);
}
