using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;
using Microsoft.Extensions.Logging;

namespace FragranceCatalog.Application.Tests.Sync;

public sealed class CloseInterruptedSyncRunsTests
{
    private readonly FakeCatalogSyncStore _store = new();
    private readonly ListLogger<CloseInterruptedSyncRuns> _logger = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_RunningRuns_FailsEachAsInterruptedAndSavesIt()
    {
        var firstRun = _store.AddRunningRun(SyncTestData.PreviousSyncAt);
        var secondRun = _store.AddRunningRun(SyncTestData.PreviousSyncAt);

        var closedCount = await CreateUseCase().ExecuteAsync(Token);

        closedCount.ShouldBe(2);
        foreach (var run in new[] { firstRun, secondRun })
        {
            run.Status.ShouldBe(SyncStatus.Failed);
            run.FinishedAt.ShouldBe(SyncTestData.Now);
            _store.PersistedStatusOf(run).ShouldBe(SyncStatus.Failed);
            var error = run.Errors.ShouldHaveSingleItem();
            error.Url.ShouldBe(CloseInterruptedSyncRuns.SyncErrorLocation);
            error.Message.ShouldBe(CloseInterruptedSyncRuns.InterruptedMessage);
            error.Kind.ShouldBe(SyncErrorKind.Interrupted);
            run.FailureReason.ShouldBe(SyncFailureReason.Interrupted);
        }

        _logger.Entries.Count(entry => entry.Level == LogLevel.Warning).ShouldBe(2);
    }

    [Fact]
    public async Task ExecuteAsync_FinishedRun_IsLeftAlone()
    {
        var finishedRun = _store.AddRunningRun(SyncTestData.PreviousSyncAt);
        finishedRun.Complete(new SyncChangeCounts(1, 0, 0, 0), SyncTestData.PreviousSyncAt);

        var closedCount = await CreateUseCase().ExecuteAsync(Token);

        closedCount.ShouldBe(0);
        finishedRun.Status.ShouldBe(SyncStatus.Succeeded);
        finishedRun.Errors.ShouldBeEmpty();
    }

    [Fact]
    public async Task ExecuteAsync_NoRuns_ClosesNothing()
    {
        var closedCount = await CreateUseCase().ExecuteAsync(Token);

        closedCount.ShouldBe(0);
        _store.Runs.ShouldBeEmpty();
    }

    private CloseInterruptedSyncRuns CreateUseCase() => new(_store, new FixedTimeProvider(SyncTestData.Now), _logger);
}
