using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Sync;

/// <summary>How far a running sync is and how long its downloads should still take, measured from its real pace.</summary>
/// <param name="PercentComplete">Share of product pages handled, from 0 to 100 with one decimal; null while the sitemap is being read.</param>
/// <param name="EstimatedRemainingSeconds">
/// Seconds the remaining downloads should take at the pace seen so far; null until enough pages were handled, and outside the download stage.
/// </param>
public sealed record SyncProgressEstimate(decimal? PercentComplete, int? EstimatedRemainingSeconds)
{
    /// <summary>Pages that must be handled before the pace is trusted; the first pages include connection warm-up and are not representative.</summary>
    public const int MinimumProcessedForEstimate = 10;

    private const decimal WholePercent = 100m;
    private const int PercentDecimals = 1;

    /// <summary>
    /// Measures the run. The pace is the pages handled divided by the time since the downloads began, not the configured pause,
    /// so slow supplier responses and retries are taken into account.
    /// </summary>
    /// <param name="run">The running run.</param>
    /// <param name="now">Current instant.</param>
    public static SyncProgressEstimate Of(SyncRun run, DateTimeOffset now)
    {
        ArgumentNullException.ThrowIfNull(run);

        return new SyncProgressEstimate(PercentOf(run), RemainingSecondsOf(run, now));
    }

    private static decimal? PercentOf(SyncRun run) => run.TotalProductCount is > 0 and var total
        ? Math.Round(run.ProcessedProductCount * WholePercent / total, PercentDecimals, MidpointRounding.AwayFromZero)
        : null;

    private static int? RemainingSecondsOf(SyncRun run, DateTimeOffset now)
    {
        var hasReliablePace = run.Stage == SyncStage.DownloadingProducts && run.ProcessedProductCount >= MinimumProcessedForEstimate;
        if (!hasReliablePace || run.DownloadStartedAt is not { } downloadStartedAt || run.TotalProductCount is not { } total)
        {
            return null;
        }

        var secondsPerProduct = (now - downloadStartedAt).TotalSeconds / run.ProcessedProductCount;
        return (int)Math.Ceiling(secondsPerProduct * (total - run.ProcessedProductCount));
    }
}
