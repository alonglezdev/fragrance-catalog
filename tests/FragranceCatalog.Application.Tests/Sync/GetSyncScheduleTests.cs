using FragranceCatalog.Application.Sync;
using FragranceCatalog.Application.Tests.Settings;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Tests.Sync;

public sealed class GetSyncScheduleTests
{
    private static readonly DateTimeOffset _now = new(2026, 12, 17, 9, 0, 0, TimeSpan.Zero);

    private readonly FakeSettingsStore _store = new();
    private readonly FakeSyncHistoryStore _history = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_DailySyncOn_ReturnsTheNextRunFromNow()
    {
        var schedule = await CreateUseCase().ExecuteAsync(Token);

        schedule.ShouldBe(new SyncScheduleDto(true, new TimeOnly(4, 0), new DateTimeOffset(2026, 12, 17, 10, 0, 0, TimeSpan.Zero), null));
    }

    [Fact]
    public async Task ExecuteAsync_DailySyncSwitchedOff_ReturnsOffWithoutNextRun()
    {
        _store.Sync.Update(isDailySyncEnabled: false, new TimeOnly(4, 0), 20, 1000, 30);

        var schedule = await CreateUseCase().ExecuteAsync(Token);

        schedule.IsDailySyncOn.ShouldBeFalse();
        schedule.NextRunAt.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_EnvironmentDoesNotScheduleTheJob_ReturnsOffEvenIfSwitchedOn()
    {
        _store.IsDailyJobAllowed = false;

        var schedule = await CreateUseCase().ExecuteAsync(Token);

        schedule.IsDailySyncOn.ShouldBeFalse();
        schedule.NextRunAt.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_LaterSyncsFailed_ReturnsTheEndOfTheLastOneThatFinished()
    {
        var finishedAt = _now.AddDays(-10);
        AddRun(_now.AddDays(-20), run => run.Complete(new SyncChangeCounts(1, 0, 0, 0), _now.AddDays(-20)));
        AddRun(_now.AddDays(-10), run => run.Complete(new SyncChangeCounts(0, 2, 0, 0), finishedAt));
        AddRun(_now.AddDays(-3), run => run.Fail(SyncFailureReason.TooManyFailedPages, _now.AddDays(-3)));
        AddRun(_now.AddDays(-2), run => run.Fail(SyncFailureReason.Cancelled, _now.AddDays(-2)));
        AddRun(_now.AddHours(-1), run => run.Fail(SyncFailureReason.Interrupted, _now));

        var schedule = await CreateUseCase().ExecuteAsync(Token);

        schedule.LastSucceededAt.ShouldBe(finishedAt);
    }

    [Fact]
    public async Task ExecuteAsync_NoSyncHasFinished_ReturnsNoLastSucceededInstant()
    {
        AddRun(_now.AddDays(-1), run => run.Fail(SyncFailureReason.Interrupted, _now));
        AddRun(_now, _ => { });

        var schedule = await CreateUseCase().ExecuteAsync(Token);

        schedule.LastSucceededAt.ShouldBeNull();
    }

    private void AddRun(DateTimeOffset startedAt, Action<SyncRun> end)
    {
        var run = SyncRun.Start(SyncTrigger.Manual, startedAt);
        end(run);
        _history.Runs.Add(run);
    }

    private GetSyncSchedule CreateUseCase() => new(_store, _store, _history, new FixedTimeProvider(_now));
}
