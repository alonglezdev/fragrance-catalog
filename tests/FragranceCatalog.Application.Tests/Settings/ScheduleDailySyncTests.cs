using FragranceCatalog.Application.Settings;

namespace FragranceCatalog.Application.Tests.Settings;

public sealed class ScheduleDailySyncTests
{
    private readonly FakeSettingsStore _store = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_StoredSettings_AreHandedToTheScheduler()
    {
        await new ScheduleDailySync(_store, _store).ExecuteAsync(Token);

        _store.ScheduledSettings.ShouldHaveSingleItem().ShouldBeSameAs(_store.Sync);
    }

    [Fact]
    public async Task ExecuteAsync_DailySyncOff_SchedulerStillReceivesItToRemoveTheJob()
    {
        _store.Sync.Update(false, _store.Sync.DailySyncTime, _store.Sync.TimeZoneId, _store.Sync.FailureThresholdPercent, _store.Sync.DelayBetweenRequestsMs, _store.Sync.RequestTimeoutSeconds);

        await new ScheduleDailySync(_store, _store).ExecuteAsync(Token);

        _store.ScheduledSettings.ShouldHaveSingleItem().IsDailySyncEnabled.ShouldBeFalse();
        _store.SaveCount.ShouldBe(0);
    }
}
