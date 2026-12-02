using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Tests.Sync;

public sealed class SyncProgressReporterTests
{
    private static readonly TimeSpan _interval = TimeSpan.FromSeconds(SyncProgressReporter.MinimumSecondsBetweenSaves);

    private readonly FakeCatalogSyncStore _store = new();
    private readonly ManualTimeProvider _clock = new(SyncTestData.Now);
    private readonly SyncRun _run;
    private readonly SyncProgressReporter _reporter;

    public SyncProgressReporterTests()
    {
        _run = _store.AddRunningRun(SyncTestData.Now);
        _reporter = new SyncProgressReporter(_store, _clock);
    }

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task SaveProgressIfDueAsync_SeveralReportsInARow_SavesOnce()
    {
        for (var report = 0; report < 5; report++)
        {
            await _reporter.SaveProgressIfDueAsync(_run, Token);
            _clock.Advance(TimeSpan.FromMilliseconds(500));
        }

        _store.ProgressSaves.Count.ShouldBe(1);
    }

    [Fact]
    public async Task SaveProgressIfDueAsync_IntervalElapsed_SavesAgain()
    {
        await _reporter.SaveProgressIfDueAsync(_run, Token);
        _clock.Advance(_interval - TimeSpan.FromMilliseconds(1));
        await _reporter.SaveProgressIfDueAsync(_run, Token);
        _clock.Advance(TimeSpan.FromMilliseconds(1));

        await _reporter.SaveProgressIfDueAsync(_run, Token);

        _store.ProgressSaves.Count.ShouldBe(2);
    }

    [Fact]
    public async Task SaveStageChangeAsync_RightAfterAnotherSave_AlwaysSaves()
    {
        await _reporter.SaveProgressIfDueAsync(_run, Token);

        await _reporter.SaveStageChangeAsync(_run, Token);
        await _reporter.SaveStageChangeAsync(_run, Token);

        _store.ProgressSaves.Count.ShouldBe(3);
    }

    [Fact]
    public async Task SaveProgressIfDueAsync_RightAfterStageChange_WaitsForTheInterval()
    {
        await _reporter.SaveStageChangeAsync(_run, Token);

        await _reporter.SaveProgressIfDueAsync(_run, Token);

        _store.ProgressSaves.Count.ShouldBe(1);
    }
}
