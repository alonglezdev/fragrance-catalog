using FragranceCatalog.Domain.Sync;
using Microsoft.Extensions.Logging;

namespace FragranceCatalog.Application.Sync;

/// <summary>
/// Brings the catalog up to date with the supplier: reads every product page, then applies all the changes at once or none of them.
/// One instance serves one sync, because the supplier source remembers its last request to keep the pause between requests.
/// Callers must guarantee that only one sync runs at a time: starting one closes any run still marked as running, even a live one
/// (see <see cref="CloseInterruptedSyncRuns"/>).
/// </summary>
/// <param name="store">Catalog data.</param>
/// <param name="source">Supplier catalog, the same instance for the whole sync.</param>
/// <param name="closeInterruptedSyncRuns">Closes runs left as running before this sync starts.</param>
/// <param name="timeProvider">Clock of the run and of the prices it captures.</param>
/// <param name="logger">Start, end, counts and every recorded error of each run, keyed by the run id.</param>
public sealed class SyncSupplierCatalog(
    ICatalogSyncStore store,
    ISupplierCatalogSource source,
    CloseInterruptedSyncRuns closeInterruptedSyncRuns,
    TimeProvider timeProvider,
    ILogger<SyncSupplierCatalog> logger)
{
    private const string SitemapErrorLocation = "sitemap";
    private const string EmptyCatalogMessage = "The supplier catalog lists no products.";
    private const string CancelledMessage = "The sync was cancelled.";

    /// <summary>
    /// Runs one sync. The run is stored as running from the start and that same row is updated when it ends.
    /// Pages that fail and products the domain rejects are recorded and skipped; too many of them, or a catalog that cannot be listed,
    /// end the run as failed without changing anything. A cancelled sync or an unexpected error also ends the run as failed
    /// and is then rethrown; an unexpected error is logged before the failed run is saved, so it is not lost if that save fails too.
    /// Earlier runs left as running are closed as failed. Stage changes are saved at once and download progress every few seconds
    /// (see <see cref="SyncProgressReporter"/>), together with the errors recorded so far.
    /// </summary>
    /// <param name="trigger">What started the sync.</param>
    /// <param name="cancellationToken">Stops the sync.</param>
    /// <returns>The finished run, whether it succeeded or failed.</returns>
    public async Task<SyncRun> ExecuteAsync(SyncTrigger trigger, CancellationToken cancellationToken)
    {
        var run = await StartRunAsync(trigger, cancellationToken);
        var progress = new SyncProgressReporter(store, timeProvider);
        try
        {
            return await RunAsync(run, progress, cancellationToken);
        }
        catch (Exception exception) when (!run.IsFinished)
        {
            var isCancelled = exception is OperationCanceledException && cancellationToken.IsCancellationRequested;
            LogStopped(run, exception, isCancelled);
            var (kind, reason) = isCancelled
                ? (SyncErrorKind.Cancelled, SyncFailureReason.Cancelled)
                : (SyncErrorKind.Unexpected, SyncFailureReason.Unexpected);
            RecordError(run, kind, CloseInterruptedSyncRuns.SyncErrorLocation, isCancelled ? CancelledMessage : exception.Message);
            await SaveAsFailedAsync(run, reason);
            throw;
        }
    }

    private async Task<SyncRun> StartRunAsync(SyncTrigger trigger, CancellationToken cancellationToken)
    {
        await closeInterruptedSyncRuns.ExecuteAsync(cancellationToken);

        var run = SyncRun.Start(trigger, timeProvider.GetUtcNow());
        await store.SaveStartedRunAsync(run, cancellationToken);
        logger.SyncStarted(run.Id, run.Trigger);
        return run;
    }

    private async Task<SyncRun> RunAsync(SyncRun run, SyncProgressReporter progress, CancellationToken cancellationToken)
    {
        var settings = await store.GetSettingsAsync(cancellationToken);
        var pacing = SupplierRequestPacing.From(settings);
        var productUrls = await ReadProductUrlsAsync(run, pacing, cancellationToken);
        if (productUrls.Count == 0)
        {
            return await SaveAsFailedAsync(run, WhyNoProductsWereListed(run));
        }

        var supplierProducts = await DownloadProductsAsync(run, productUrls, pacing, progress, cancellationToken);
        var plan = await CreatePlanAsync(run, supplierProducts, cancellationToken);
        if (settings.IsFailureThresholdExceeded(run.ErrorCount, productUrls.Count))
        {
            logger.FailureThresholdExceeded(run.Id, run.ErrorCount, productUrls.Count, settings.FailureThresholdPercent);
            return await SaveAsFailedAsync(run, SyncFailureReason.TooManyFailedPages);
        }

        await ApplyPlanAsync(run, plan, cancellationToken);
        return run;
    }

    private async Task<IReadOnlyList<string>> ReadProductUrlsAsync(SyncRun run, SupplierRequestPacing pacing, CancellationToken cancellationToken)
    {
        try
        {
            var productUrls = await source.GetProductUrlsAsync(pacing, cancellationToken);
            if (productUrls.Count == 0)
            {
                RecordError(run, SyncErrorKind.CatalogEmpty, SitemapErrorLocation, EmptyCatalogMessage);
            }

            logger.SupplierCatalogListed(run.Id, productUrls.Count);
            return productUrls;
        }
        catch (SupplierCatalogException exception)
        {
            RecordError(run, SyncErrorKind.SitemapUnreadable, SitemapErrorLocation, exception.Message);
            return [];
        }
    }

    private async Task<List<SupplierProduct>> DownloadProductsAsync(
        SyncRun run,
        IReadOnlyList<string> productUrls,
        SupplierRequestPacing pacing,
        SyncProgressReporter progress,
        CancellationToken cancellationToken)
    {
        run.BeginDownloadingProducts(productUrls.Count, timeProvider.GetUtcNow());
        await progress.SaveStageChangeAsync(run, cancellationToken);
        var supplierProducts = await ReadProductsAsync(run, productUrls, pacing, progress, cancellationToken);
        run.BeginApplyingChanges(timeProvider.GetUtcNow());
        await progress.SaveStageChangeAsync(run, cancellationToken);
        return supplierProducts;
    }

    private async Task<List<SupplierProduct>> ReadProductsAsync(
        SyncRun run,
        IReadOnlyList<string> productUrls,
        SupplierRequestPacing pacing,
        SyncProgressReporter progress,
        CancellationToken cancellationToken)
    {
        var supplierProducts = new List<SupplierProduct>(productUrls.Count);
        foreach (var productUrl in productUrls)
        {
            if (await ReadProductOrRecordErrorAsync(run, productUrl, pacing, cancellationToken) is { } supplierProduct)
            {
                supplierProducts.Add(supplierProduct);
            }

            run.RecordProductProcessed(timeProvider.GetUtcNow());
            await progress.SaveProgressIfDueAsync(run, cancellationToken);
        }

        return supplierProducts;
    }

    private async Task<SupplierProduct?> ReadProductOrRecordErrorAsync(
        SyncRun run,
        string productUrl,
        SupplierRequestPacing pacing,
        CancellationToken cancellationToken)
    {
        try
        {
            return await source.GetProductAsync(productUrl, pacing, cancellationToken);
        }
        catch (SupplierCatalogException exception)
        {
            RecordError(run, exception.Kind, productUrl, exception.Message);
            return null;
        }
    }

    private async Task<CatalogSyncPlan> CreatePlanAsync(SyncRun run, IReadOnlyList<SupplierProduct> supplierProducts, CancellationToken cancellationToken)
    {
        var snapshot = await store.GetCatalogSnapshotAsync(cancellationToken);
        var unreadProductUrls = run.Errors.Select(error => error.Url).ToList();
        var plan = CatalogSyncPlanner.Create(snapshot, supplierProducts, unreadProductUrls, timeProvider.GetUtcNow());
        foreach (var rejectedProduct in plan.RejectedProducts)
        {
            RecordError(run, SyncErrorKind.ProductRejected, rejectedProduct.SourceUrl, rejectedProduct.Reason);
        }

        return plan;
    }

    private async Task ApplyPlanAsync(SyncRun run, CatalogSyncPlan plan, CancellationToken cancellationToken)
    {
        run.Complete(plan.Counts, timeProvider.GetUtcNow());
        try
        {
            await store.ApplyPlanAsync(plan, run, cancellationToken);
        }
        catch
        {
            run.ReopenAfterFailedSave();
            throw;
        }

        logger.SyncSucceeded(
            run.Id,
            DurationOf(run).TotalMilliseconds,
            run.CreatedCount,
            run.PriceChangedCount,
            run.DiscontinuedCount,
            run.ReactivatedCount,
            run.ErrorCount);
    }

    private static SyncFailureReason WhyNoProductsWereListed(SyncRun run) =>
        run.Errors.Any(error => error.Kind == SyncErrorKind.CatalogEmpty)
            ? SyncFailureReason.CatalogEmpty
            : SyncFailureReason.SitemapUnreadable;

    private async Task<SyncRun> SaveAsFailedAsync(SyncRun run, SyncFailureReason reason)
    {
        run.Fail(reason, timeProvider.GetUtcNow());
        await store.SaveFailedRunAsync(run, CancellationToken.None);
        logger.SyncFailed(run.Id, DurationOf(run).TotalMilliseconds, run.ErrorCount);
        return run;
    }

    private void RecordError(SyncRun run, SyncErrorKind kind, string location, string message)
    {
        run.RecordError(kind, location, message);
        logger.SyncErrorRecorded(run.Id, location, message);
    }

    private void LogStopped(SyncRun run, Exception exception, bool isCancelled)
    {
        if (isCancelled)
        {
            logger.SyncCancelled(run.Id);
            return;
        }

        logger.SyncCrashed(exception, run.Id);
    }

    private static TimeSpan DurationOf(SyncRun run) => run.FinishedAt is { } finishedAt ? finishedAt - run.StartedAt : TimeSpan.Zero;
}
