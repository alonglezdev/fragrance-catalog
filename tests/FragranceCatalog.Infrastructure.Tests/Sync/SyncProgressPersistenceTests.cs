using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Sync;
using FragranceCatalog.Infrastructure.Tests.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;

namespace FragranceCatalog.Infrastructure.Tests.Sync;

public sealed class SyncProgressPersistenceTests(PostgresDatabaseFixture database)
{
    private static readonly DateTimeOffset _startedAt = new(2026, 11, 3, 4, 0, 0, TimeSpan.Zero);

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task SaveProgressAsync_SeveralSaves_StoresStageCountsAndEachErrorOnce()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);
        await using var context = database.CreateDbContext();
        var store = new CatalogSyncStore(context);
        await store.SaveStartedRunAsync(run, Token);
        run.BeginDownloadingProducts(10, _startedAt.AddSeconds(2));
        run.RecordProductProcessed(_startedAt.AddSeconds(3));
        run.RecordError(SyncErrorKind.ProductPageUnreadable, "https://magnaperfumes.com/a/", "Timeout");
        await store.SaveProgressAsync(run, Token);
        run.RecordProductProcessed(_startedAt.AddSeconds(4));
        run.RecordError(SyncErrorKind.ProductPageUnreadable, "https://magnaperfumes.com/b/", "Not found");

        await store.SaveProgressAsync(run, Token);

        var stored = await LoadRunAsync(run.Id);
        stored.Status.ShouldBe(SyncStatus.Running);
        stored.Stage.ShouldBe(SyncStage.DownloadingProducts);
        stored.TotalProductCount.ShouldBe(10);
        stored.ProcessedProductCount.ShouldBe(2);
        stored.DownloadStartedAt.ShouldBe(_startedAt.AddSeconds(2));
        stored.LastProgressAt.ShouldBe(_startedAt.AddSeconds(4));
        stored.ErrorCount.ShouldBe(2);
        stored.Errors.Select(error => error.Url).ShouldBe(["https://magnaperfumes.com/a/", "https://magnaperfumes.com/b/"], ignoreOrder: true);
    }

    [Fact]
    public async Task SaveFailedRunAsync_AfterProgressSaves_AddsOnlyTheNewErrors()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);
        await using var context = database.CreateDbContext();
        var store = new CatalogSyncStore(context);
        await store.SaveStartedRunAsync(run, Token);
        run.RecordError(SyncErrorKind.ProductPageUnreadable, "https://magnaperfumes.com/a/", "Timeout");
        await store.SaveProgressAsync(run, Token);
        run.RecordError(SyncErrorKind.ProductPageUnreadable, "sync", "The sync was cancelled.");
        run.Fail(SyncFailureReason.TooManyFailedPages, _startedAt.AddMinutes(1));

        await store.SaveFailedRunAsync(run, Token);

        var stored = await LoadRunAsync(run.Id);
        stored.Status.ShouldBe(SyncStatus.Failed);
        stored.Errors.Count.ShouldBe(2);
        stored.ErrorCount.ShouldBe(2);
    }

    [Fact]
    public async Task CloseInterruptedSyncRuns_RunCutAfterProgressSave_KeepsTheErrorsSavedSoFar()
    {
        var run = SyncRun.Start(SyncTrigger.Scheduled, _startedAt);
        await using (var syncContext = database.CreateDbContext())
        {
            var syncStore = new CatalogSyncStore(syncContext);
            await syncStore.SaveStartedRunAsync(run, Token);
            run.BeginDownloadingProducts(50, _startedAt.AddSeconds(2));
            run.RecordError(SyncErrorKind.ProductPageUnreadable, "https://magnaperfumes.com/a/", "Timeout");
            run.RecordError(SyncErrorKind.ProductPageUnreadable, "https://magnaperfumes.com/b/", "Not found");
            await syncStore.SaveProgressAsync(run, Token);
        }

        await using var restartContext = database.CreateDbContext();
        var closeInterrupted = new CloseInterruptedSyncRuns(
            new SingleRunSyncStore(new CatalogSyncStore(restartContext), run.Id),
            new FixedClock(_startedAt.AddHours(1)),
            NullLogger<CloseInterruptedSyncRuns>.Instance);
        await closeInterrupted.ExecuteAsync(Token);

        var stored = await LoadRunAsync(run.Id);
        stored.Status.ShouldBe(SyncStatus.Failed);
        stored.Stage.ShouldBe(SyncStage.DownloadingProducts);
        stored.ErrorCount.ShouldBe(3);
        stored.Errors.Select(error => error.Url).ShouldBe(
            ["https://magnaperfumes.com/a/", "https://magnaperfumes.com/b/", CloseInterruptedSyncRuns.SyncErrorLocation],
            ignoreOrder: true);
    }

    private async Task<SyncRun> LoadRunAsync(Guid runId)
    {
        await using var context = database.CreateDbContext();
        return await context.SyncRuns.AsNoTracking().Include(run => run.Errors).SingleAsync(run => run.Id == runId, Token);
    }

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }

    private sealed class SingleRunSyncStore(ICatalogSyncStore inner, Guid runId) : ICatalogSyncStore
    {
        public async Task<IReadOnlyList<SyncRun>> GetRunningRunsAsync(CancellationToken cancellationToken) =>
            (await inner.GetRunningRunsAsync(cancellationToken)).Where(run => run.Id == runId).ToList();

        public Task SaveStartedRunAsync(SyncRun run, CancellationToken cancellationToken) => inner.SaveStartedRunAsync(run, cancellationToken);

        public Task SaveProgressAsync(SyncRun run, CancellationToken cancellationToken) => inner.SaveProgressAsync(run, cancellationToken);

        public Task<SyncSettings> GetSettingsAsync(CancellationToken cancellationToken) => inner.GetSettingsAsync(cancellationToken);

        public Task<CatalogSnapshot> GetCatalogSnapshotAsync(CancellationToken cancellationToken) => inner.GetCatalogSnapshotAsync(cancellationToken);

        public Task ApplyPlanAsync(CatalogSyncPlan plan, SyncRun run, CancellationToken cancellationToken) => inner.ApplyPlanAsync(plan, run, cancellationToken);

        public Task SaveFailedRunAsync(SyncRun run, CancellationToken cancellationToken) => inner.SaveFailedRunAsync(run, cancellationToken);
    }
}
