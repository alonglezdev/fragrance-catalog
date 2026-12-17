using System.Globalization;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Domain.Tests.Sync;

public sealed class SyncSettingsTests
{
    [Fact]
    public void CreateDefault_NewStore_UsesSpecDefaults()
    {
        var settings = SyncSettings.CreateDefault();

        settings.Id.ShouldBe(SyncSettings.SingletonId);
        settings.IsDailySyncEnabled.ShouldBeTrue();
        settings.DailySyncTime.ShouldBe(new TimeOnly(4, 0));
        settings.FailureThresholdPercent.ShouldBe(20);
        settings.DelayBetweenRequestsMs.ShouldBe(1000);
        settings.RequestTimeoutSeconds.ShouldBe(30);
    }

    [Theory]
    [InlineData(19, false)]
    [InlineData(20, false)]
    [InlineData(21, true)]
    public void IsFailureThresholdExceeded_FailuresOutOfOneHundred_OnlyExceedsAboveThreshold(int failedCount, bool expected)
    {
        var settings = SyncSettings.CreateDefault();

        var isExceeded = settings.IsFailureThresholdExceeded(failedCount, 100);

        isExceeded.ShouldBe(expected);
    }

    [Fact]
    public void IsFailureThresholdExceeded_FailuresBetweenWholePercents_ComparesExactly()
    {
        var settings = SyncSettings.CreateDefault();

        var isExceeded = settings.IsFailureThresholdExceeded(201, 1000);

        isExceeded.ShouldBeTrue();
    }

    [Fact]
    public void Update_ValidValues_ReplacesAllSettings()
    {
        var settings = SyncSettings.CreateDefault();

        settings.Update(false, new TimeOnly(23, 45), 50, 250, 120);

        settings.IsDailySyncEnabled.ShouldBeFalse();
        settings.DailySyncTime.ShouldBe(new TimeOnly(23, 45));
        settings.FailureThresholdPercent.ShouldBe(50);
        settings.DelayBetweenRequestsMs.ShouldBe(250);
        settings.RequestTimeoutSeconds.ShouldBe(120);
    }

    [Fact]
    public void Update_TimeWithSeconds_ThrowsArgumentException()
    {
        var settings = SyncSettings.CreateDefault();

        Should.Throw<ArgumentException>(() => settings.Update(true, new TimeOnly(4, 0, 30), 20, 1000, 30));
    }

    [Theory]
    [InlineData(0, 1000, 30)]
    [InlineData(101, 1000, 30)]
    [InlineData(20, 249, 30)]
    [InlineData(20, 10001, 30)]
    [InlineData(20, 1000, 4)]
    [InlineData(20, 1000, 121)]
    public void Update_OperationalValueOutOfRange_ThrowsArgumentException(int failureThresholdPercent, int delayBetweenRequestsMs, int requestTimeoutSeconds)
    {
        var settings = SyncSettings.CreateDefault();

        Should.Throw<ArgumentException>(() => settings.Update(true, new TimeOnly(4, 0), failureThresholdPercent, delayBetweenRequestsMs, requestTimeoutSeconds));
    }

    [Fact]
    public void TimeZoneId_Fixed_IsAKnownIanaZone()
    {
        var timeZone = TimeZoneInfo.FindSystemTimeZoneById(SyncSettings.TimeZoneId);

        timeZone.HasIanaId.ShouldBeTrue();
        SyncSettings.TimeZoneId.ShouldBe("America/Mexico_City");
    }

    [Theory]
    [InlineData("2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z")]
    [InlineData("2026-12-17T10:00:00Z", "2026-12-18T10:00:00Z")]
    [InlineData("2026-12-17T10:30:00Z", "2026-12-18T10:00:00Z")]
    [InlineData("2026-12-18T05:30:00Z", "2026-12-18T10:00:00Z")]
    public void NextDailySyncAfter_DailyAtFourInMexicoCity_ReturnsTheNextFourOClock(string now, string expected)
    {
        var settings = SyncSettings.CreateDefault();

        var nextRun = settings.NextDailySyncAfter(DateTimeOffset.Parse(now, CultureInfo.InvariantCulture));

        nextRun.ShouldBe(DateTimeOffset.Parse(expected, CultureInfo.InvariantCulture));
    }

    [Fact]
    public void NextDailySyncAfter_TimeChangedToNight_UsesTheNewTime()
    {
        var settings = SyncSettings.CreateDefault();
        settings.Update(isDailySyncEnabled: false, new TimeOnly(23, 30), 20, 1000, 30);

        var nextRun = settings.NextDailySyncAfter(new DateTimeOffset(2026, 12, 17, 18, 0, 0, TimeSpan.Zero));

        nextRun.ShouldBe(new DateTimeOffset(2026, 12, 18, 5, 30, 0, TimeSpan.Zero));
    }
}
