using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Tests.Sync;

public sealed class GetCurrentSyncTests
{
    private static readonly DateTimeOffset _downloadStartedAt = SyncTestData.Now.AddSeconds(5);

    private readonly FakeSyncHistoryStore _history = new();
    private readonly ManualTimeProvider _clock = new(SyncTestData.Now);

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_NothingRunningOrQueued_ReturnsNull()
    {
        var current = await CreateUseCase().ExecuteAsync(Token);

        current.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_JobQueuedWithoutRun_ReturnsQueuedWithoutProgress()
    {
        _history.IsSyncQueued = true;

        var current = await CreateUseCase().ExecuteAsync(Token);

        current.ShouldBe(CurrentSyncDto.Queued());
    }

    [Fact]
    public async Task ExecuteAsync_RunDownloading_ReturnsProgressAndEstimateFromRealPace()
    {
        var run = DownloadingRun(totalProductCount: 100, processedProductCount: 20);
        _history.IsSyncQueued = true;
        _clock.Advance(_downloadStartedAt.AddSeconds(40) - _clock.GetUtcNow());

        var current = await CreateUseCase().ExecuteAsync(Token);

        current.ShouldNotBeNull();
        current.Status.ShouldBe(CurrentSyncStatus.Running);
        current.RunId.ShouldBe(run.Id);
        current.Stage.ShouldBe(SyncStage.DownloadingProducts);
        current.TotalProductCount.ShouldBe(100);
        current.ProcessedProductCount.ShouldBe(20);
        current.ErrorCount.ShouldBe(1);
        current.PercentComplete.ShouldBe(20.0m);
        current.StartedAt.ShouldBe(SyncTestData.Now);
        current.EstimatedRemainingSeconds.ShouldBe(160);
    }

    [Fact]
    public async Task ExecuteAsync_FewerProductsThanTheMinimum_HasNoEstimate()
    {
        DownloadingRun(totalProductCount: 100, processedProductCount: SyncProgressEstimate.MinimumProcessedForEstimate - 1);
        _clock.Advance(TimeSpan.FromSeconds(30));

        var current = await CreateUseCase().ExecuteAsync(Token);

        current!.EstimatedRemainingSeconds.ShouldBeNull();
        current.PercentComplete.ShouldBe(9.0m);
    }

    [Fact]
    public async Task ExecuteAsync_RunReadingSitemap_HasNoPercentNorEstimate()
    {
        _history.Runs.Add(SyncRun.Start(SyncTrigger.Manual, SyncTestData.Now));

        var current = await CreateUseCase().ExecuteAsync(Token);

        current!.Stage.ShouldBe(SyncStage.ReadingSitemap);
        current.PercentComplete.ShouldBeNull();
        current.EstimatedRemainingSeconds.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_RunApplyingChanges_IsCompleteWithoutEstimate()
    {
        var run = DownloadingRun(totalProductCount: 12, processedProductCount: 12);
        run.BeginApplyingChanges(_downloadStartedAt.AddMinutes(1));
        _clock.Advance(TimeSpan.FromMinutes(2));

        var current = await CreateUseCase().ExecuteAsync(Token);

        current!.PercentComplete.ShouldBe(100.0m);
        current.EstimatedRemainingSeconds.ShouldBeNull();
    }

    private SyncRun DownloadingRun(int totalProductCount, int processedProductCount)
    {
        var run = SyncRun.Start(SyncTrigger.Manual, SyncTestData.Now);
        run.BeginDownloadingProducts(totalProductCount, _downloadStartedAt);
        run.RecordError(SyncErrorKind.ProductPageUnreadable, SyncTestData.UrlOf("1"), "Timeout");
        for (var processed = 0; processed < processedProductCount; processed++)
        {
            run.RecordProductProcessed(_downloadStartedAt.AddSeconds(processed));
        }

        _history.Runs.Add(run);
        return run;
    }

    private GetCurrentSync CreateUseCase() => new(_history, _history, _clock);
}
