using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Tests.Sync;

public sealed class SyncAdministrationTests
{
    private readonly FakeSyncHistoryStore _history = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task StartManualSync_NoSyncRunning_EnqueuesOneSync()
    {
        _history.Runs.Add(FinishedRun(SyncTestData.PreviousSyncAt));

        var result = await new StartManualSync(_history, _history).ExecuteAsync(Token);

        result.IsSuccess.ShouldBeTrue();
        _history.EnqueuedSyncCount.ShouldBe(1);
    }

    [Fact]
    public async Task StartManualSync_SyncRunning_ReturnsConflictAndEnqueuesNothing()
    {
        _history.Runs.Add(SyncRun.Start(SyncTrigger.Scheduled, SyncTestData.PreviousSyncAt));

        var result = await new StartManualSync(_history, _history).ExecuteAsync(Token);

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(SyncErrors.SyncAlreadyRunning);
        error.Kind.ShouldBe(ErrorKind.Conflict);
        _history.EnqueuedSyncCount.ShouldBe(0);
    }

    [Fact]
    public async Task StartManualSync_SyncQueuedButNotStarted_ReturnsConflictAndEnqueuesNothing()
    {
        _history.IsSyncQueued = true;

        var result = await new StartManualSync(_history, _history).ExecuteAsync(Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(SyncErrors.SyncAlreadyRunning);
        _history.EnqueuedSyncCount.ShouldBe(0);
    }

    [Fact]
    public async Task ListSyncRuns_SecondPage_ReturnsItsRunsMostRecentFirstWithTotals()
    {
        var runs = Enumerable.Range(0, 5).Select(day => FinishedRun(SyncTestData.PreviousSyncAt.AddDays(day))).ToList();
        _history.Runs.AddRange(runs);

        var result = await new ListSyncRuns(_history).ExecuteAsync(new ListSyncRunsRequest(Page: 2, PageSize: 2), Token);

        var page = result.Value;
        page.Items.Select(run => run.Id).ShouldBe([runs[2].Id, runs[1].Id]);
        page.TotalCount.ShouldBe(5);
        page.TotalPages.ShouldBe(3);
        page.Page.ShouldBe(2);
        _history.ReceivedPaging.ShouldBe((2, 2));
    }

    [Fact]
    public async Task ListSyncRuns_NoRuns_HasZeroPages()
    {
        var result = await new ListSyncRuns(_history).ExecuteAsync(new ListSyncRunsRequest(), Token);

        result.Value.Items.ShouldBeEmpty();
        result.Value.TotalPages.ShouldBe(0);
    }

    [Fact]
    public async Task ListSyncRuns_InvalidPageAndSize_ReturnsBothErrors()
    {
        var result = await new ListSyncRuns(_history).ExecuteAsync(new ListSyncRunsRequest(Page: 0, PageSize: ListSyncRunsRequest.MaxPageSize + 1), Token);

        result.Errors.Select(error => error.Code).ShouldBe([SyncErrors.InvalidPage, SyncErrors.InvalidPageSize]);
        _history.ReceivedPaging.ShouldBeNull();
    }

    [Fact]
    public async Task GetSyncRun_ExistingRun_ReturnsCountsAndErrors()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, SyncTestData.PreviousSyncAt);
        run.RecordError(SyncErrorKind.ProductPageUnreadable, SyncTestData.UrlOf("1"), "Timeout");
        run.Complete(new SyncChangeCounts(3, 2, 1, 0), SyncTestData.Now);
        _history.Runs.Add(run);

        var result = await new GetSyncRun(_history).ExecuteAsync(run.Id, Token);

        result.Value.Run.ShouldBe(SyncRunDto.From(run));
        result.Value.Run.CreatedCount.ShouldBe(3);
        result.Value.Errors.ShouldBe([new SyncRunErrorDto(SyncErrorKind.ProductPageUnreadable, SyncTestData.UrlOf("1"), "Timeout", null)]);
    }

    [Fact]
    public async Task GetSyncRun_ErrorOfCatalogPerfume_NamesThePerfume()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, SyncTestData.PreviousSyncAt);
        run.RecordError(SyncErrorKind.ProductPageUnavailable, SyncTestData.UrlOf("1"), "Could not download");
        run.RecordError(SyncErrorKind.ProductPageUnreadable, SyncTestData.UrlOf("2"), "No price");
        run.Fail(SyncFailureReason.TooManyFailedPages, SyncTestData.Now);
        _history.Runs.Add(run);
        var perfume = new SyncErrorProductDto(Guid.CreateVersion7(), "Khamrah EDP 100ml Unisex", "Khamrah EDP", 100, Gender.Unisex, null, "Lattafa");
        _history.Products.Add(new SyncErrorProduct(SyncTestData.UrlOf("1"), perfume));

        var result = await new GetSyncRun(_history).ExecuteAsync(run.Id, Token);

        result.Value.Run.FailureReason.ShouldBe(SyncFailureReason.TooManyFailedPages);
        result.Value.Errors.Select(error => error.Product).ShouldBe([perfume, null]);
        result.Value.Errors.Select(error => error.Kind).ShouldBe([SyncErrorKind.ProductPageUnavailable, SyncErrorKind.ProductPageUnreadable]);
    }

    [Fact]
    public async Task GetSyncRun_UnknownRun_ReturnsNotFound()
    {
        var runId = Guid.CreateVersion7();

        var result = await new GetSyncRun(_history).ExecuteAsync(runId, Token);

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(SyncErrors.SyncRunNotFound);
        error.Kind.ShouldBe(ErrorKind.NotFound);
        error.Value.ShouldBe(runId.ToString());
    }

    private static SyncRun FinishedRun(DateTimeOffset startedAt)
    {
        var run = SyncRun.Start(SyncTrigger.Scheduled, startedAt);
        run.Complete(new SyncChangeCounts(0, 0, 0, 0), startedAt);
        return run;
    }
}
