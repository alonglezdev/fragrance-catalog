using FragranceCatalog.Application.Sync;
using FragranceCatalog.Application.Tests.Settings;

namespace FragranceCatalog.Application.Tests.Sync;

public sealed class GetSyncScheduleTests
{
    private static readonly DateTimeOffset _now = new(2026, 12, 17, 9, 0, 0, TimeSpan.Zero);

    private readonly FakeSettingsStore _store = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_DailySyncOn_ReturnsTheNextRunFromNow()
    {
        var schedule = await CreateUseCase().ExecuteAsync(Token);

        schedule.ShouldBe(new SyncScheduleDto(true, new TimeOnly(4, 0), new DateTimeOffset(2026, 12, 17, 10, 0, 0, TimeSpan.Zero)));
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

    private GetSyncSchedule CreateUseCase() => new(_store, _store, new FixedTimeProvider(_now));
}
