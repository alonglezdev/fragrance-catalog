using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Domain.Tests.Sync;

public sealed class SyncRunProgressTests
{
    private static readonly DateTimeOffset _startedAt = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Start_NewRun_IsReadingSitemapWithoutCounts()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);

        run.Stage.ShouldBe(SyncStage.ReadingSitemap);
        run.TotalProductCount.ShouldBeNull();
        run.ProcessedProductCount.ShouldBe(0);
        run.DownloadStartedAt.ShouldBeNull();
        run.LastProgressAt.ShouldBe(_startedAt);
    }

    [Fact]
    public void BeginDownloadingProducts_AfterSitemap_SetsTotalStageAndStart()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);
        var downloadStartedAt = _startedAt.AddSeconds(3);

        run.BeginDownloadingProducts(250, downloadStartedAt);

        run.Stage.ShouldBe(SyncStage.DownloadingProducts);
        run.TotalProductCount.ShouldBe(250);
        run.DownloadStartedAt.ShouldBe(downloadStartedAt);
        run.LastProgressAt.ShouldBe(downloadStartedAt);
    }

    [Fact]
    public void RecordProductProcessed_WhileDownloading_CountsUpAndMovesLastProgress()
    {
        var run = DownloadingRun(totalProductCount: 3);
        var processedAt = _startedAt.AddSeconds(10);

        run.RecordProductProcessed(_startedAt.AddSeconds(5));
        run.RecordProductProcessed(processedAt);

        run.ProcessedProductCount.ShouldBe(2);
        run.LastProgressAt.ShouldBe(processedAt);
    }

    [Fact]
    public void RecordProductProcessed_BeforeDownloads_ThrowsInvalidOperationException()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);

        Should.Throw<InvalidOperationException>(() => run.RecordProductProcessed(_startedAt));
    }

    [Fact]
    public void RecordProductProcessed_EveryProductAlreadyProcessed_ThrowsInvalidOperationException()
    {
        var run = DownloadingRun(totalProductCount: 1);
        run.RecordProductProcessed(_startedAt);

        Should.Throw<InvalidOperationException>(() => run.RecordProductProcessed(_startedAt));
    }

    [Fact]
    public void BeginDownloadingProducts_AlreadyDownloading_ThrowsInvalidOperationException()
    {
        var run = DownloadingRun(totalProductCount: 3);

        Should.Throw<InvalidOperationException>(() => run.BeginDownloadingProducts(5, _startedAt));
    }

    [Fact]
    public void BeginDownloadingProducts_AlreadyApplyingChanges_ThrowsInvalidOperationException()
    {
        var run = DownloadingRun(totalProductCount: 0);
        run.BeginApplyingChanges(_startedAt);

        Should.Throw<InvalidOperationException>(() => run.BeginDownloadingProducts(5, _startedAt));
        run.Stage.ShouldBe(SyncStage.ApplyingChanges);
    }

    [Fact]
    public void BeginApplyingChanges_FinishedRun_ThrowsInvalidOperationException()
    {
        var run = DownloadingRun(totalProductCount: 3);
        run.Fail(SyncFailureReason.TooManyFailedPages, _startedAt.AddMinutes(1));

        Should.Throw<InvalidOperationException>(() => run.BeginApplyingChanges(_startedAt.AddMinutes(1)));
    }

    [Fact]
    public void BeginDownloadingProducts_NegativeTotal_ThrowsArgumentOutOfRangeException()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);

        Should.Throw<ArgumentOutOfRangeException>(() => run.BeginDownloadingProducts(-1, _startedAt));
        run.Stage.ShouldBe(SyncStage.ReadingSitemap);
    }

    private static SyncRun DownloadingRun(int totalProductCount)
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);
        run.BeginDownloadingProducts(totalProductCount, _startedAt);
        return run;
    }
}
