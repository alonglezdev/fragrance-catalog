using System.Globalization;
using FragranceCatalog.Domain.Common;

namespace FragranceCatalog.Domain.Sync;

/// <summary>
/// Operational settings of the catalog sync, edited from the admin panel. There is exactly one row.
/// A running sync keeps the values it started with.
/// </summary>
public sealed class SyncSettings
{
    /// <summary>Identifier of the single settings row.</summary>
    public const int SingletonId = 1;

    /// <summary>Lowest failure percentage that may cancel a sync.</summary>
    public const int MinFailureThresholdPercent = 1;

    /// <summary>Highest failure percentage that may cancel a sync.</summary>
    public const int MaxFailureThresholdPercent = 100;

    /// <summary>Shortest pause between supplier requests, to stay polite with the supplier site.</summary>
    public const int MinDelayBetweenRequestsMs = 250;

    /// <summary>Longest pause between supplier requests.</summary>
    public const int MaxDelayBetweenRequestsMs = 10_000;

    /// <summary>Shortest time to wait for one supplier page.</summary>
    public const int MinRequestTimeoutSeconds = 5;

    /// <summary>Longest time to wait for one supplier page.</summary>
    public const int MaxRequestTimeoutSeconds = 120;

    /// <summary>IANA time zone of the daily sync time. Fixed: the store operates in Mexico City time.</summary>
    public const string TimeZoneId = "America/Mexico_City";

    /// <summary>Failure percentage that cancels a sync, until the administrator changes it.</summary>
    public const int DefaultFailureThresholdPercent = 20;

    /// <summary>Pause between supplier requests, until the administrator changes it.</summary>
    public const int DefaultDelayBetweenRequestsMs = 1_000;

    /// <summary>Timeout per supplier page, until the administrator changes it.</summary>
    public const int DefaultRequestTimeoutSeconds = 30;

    /// <summary>Time of day the daily sync runs, until the administrator changes it.</summary>
    public static readonly TimeOnly DefaultDailySyncTime = new(4, 0);

    private const int WholePercent = 100;

    private SyncSettings(int id)
    {
        Id = id;
    }

    /// <summary>Always <see cref="SingletonId"/>.</summary>
    public int Id { get; private set; }

    /// <summary>Whether the daily sync is scheduled; manual syncs work either way.</summary>
    public bool IsDailySyncEnabled { get; private set; }

    /// <summary>Local time of day, in <see cref="TimeZoneId"/>, when the daily sync runs. Always a whole minute.</summary>
    public TimeOnly DailySyncTime { get; private set; }

    /// <summary>When more than this percentage of products fail, the sync is cancelled and nothing is changed.</summary>
    public int FailureThresholdPercent { get; private set; }

    /// <summary>Pause between supplier requests in milliseconds.</summary>
    public int DelayBetweenRequestsMs { get; private set; }

    /// <summary>Time to wait for one supplier page before counting it as failed.</summary>
    public int RequestTimeoutSeconds { get; private set; }

    /// <summary>Settings for a new store: daily sync on at 04:00 Mexico City time, 20% failure threshold, 1 s pause and 30 s timeout.</summary>
    public static SyncSettings CreateDefault()
    {
        var settings = new SyncSettings(SingletonId);
        settings.Update(
            isDailySyncEnabled: true,
            DefaultDailySyncTime,
            DefaultFailureThresholdPercent,
            DefaultDelayBetweenRequestsMs,
            DefaultRequestTimeoutSeconds);
        return settings;
    }

    /// <summary>Whether so many products failed that the sync must be cancelled; failing exactly the threshold is still allowed.</summary>
    /// <param name="failedCount">Products that could not be read.</param>
    /// <param name="totalCount">Products the supplier lists.</param>
    public bool IsFailureThresholdExceeded(int failedCount, int totalCount) =>
        failedCount * WholePercent > FailureThresholdPercent * totalCount;

    /// <summary>
    /// The first instant after <paramref name="now"/> at which the daily sync runs: today at <see cref="DailySyncTime"/> in
    /// Mexico City if that time has not passed yet, otherwise tomorrow. It says when the daily sync would run whether or not it
    /// is switched on.
    /// </summary>
    /// <param name="now">The current instant.</param>
    public DateTimeOffset NextDailySyncAfter(DateTimeOffset now)
    {
        var timeZone = TimeZoneInfo.FindSystemTimeZoneById(TimeZoneId);
        var localNow = TimeZoneInfo.ConvertTime(now, timeZone);
        var today = DateOnly.FromDateTime(localNow.DateTime);
        var todayRun = LocalInstant(today, timeZone);
        return todayRun > now ? todayRun : LocalInstant(today.AddDays(1), timeZone);
    }

    private DateTimeOffset LocalInstant(DateOnly day, TimeZoneInfo timeZone)
    {
        var localTime = day.ToDateTime(DailySyncTime);
        while (timeZone.IsInvalidTime(localTime))
        {
            localTime = localTime.AddMinutes(1);
        }

        return new DateTimeOffset(localTime, timeZone.GetUtcOffset(localTime));
    }

    /// <summary>Lists every problem of the proposed settings; an empty list means <see cref="Update"/> will accept them.</summary>
    /// <param name="dailySyncTime">Local time of the daily sync.</param>
    /// <param name="failureThresholdPercent">Failure percentage that cancels a sync.</param>
    /// <param name="delayBetweenRequestsMs">Pause between supplier requests in milliseconds.</param>
    /// <param name="requestTimeoutSeconds">Timeout per supplier page in seconds.</param>
    public static IReadOnlyList<SyncSettingsError> Validate(
        TimeOnly dailySyncTime,
        int failureThresholdPercent,
        int delayBetweenRequestsMs,
        int requestTimeoutSeconds)
    {
        var errors = new List<SyncSettingsError>();
        if (dailySyncTime.Ticks % TimeSpan.TicksPerMinute != 0)
        {
            errors.Add(new SyncSettingsError(SyncSettingsErrorCode.DailySyncTimeNotWholeMinute, dailySyncTime.ToString("O", CultureInfo.InvariantCulture)));
        }

        AddIfOutOfRange(errors, SyncSettingsErrorCode.FailureThresholdPercentOutOfRange, failureThresholdPercent, MinFailureThresholdPercent, MaxFailureThresholdPercent);
        AddIfOutOfRange(errors, SyncSettingsErrorCode.DelayBetweenRequestsOutOfRange, delayBetweenRequestsMs, MinDelayBetweenRequestsMs, MaxDelayBetweenRequestsMs);
        AddIfOutOfRange(errors, SyncSettingsErrorCode.RequestTimeoutOutOfRange, requestTimeoutSeconds, MinRequestTimeoutSeconds, MaxRequestTimeoutSeconds);
        return errors;
    }

    /// <summary>Replaces every sync setting at once, rejecting values outside the allowed ranges.</summary>
    /// <param name="isDailySyncEnabled">Whether the daily sync is scheduled.</param>
    /// <param name="dailySyncTime">Local time of the daily sync, in whole minutes.</param>
    /// <param name="failureThresholdPercent">Failure percentage that cancels a sync.</param>
    /// <param name="delayBetweenRequestsMs">Pause between supplier requests in milliseconds.</param>
    /// <param name="requestTimeoutSeconds">Timeout per supplier page in seconds.</param>
    public void Update(
        bool isDailySyncEnabled,
        TimeOnly dailySyncTime,
        int failureThresholdPercent,
        int delayBetweenRequestsMs,
        int requestTimeoutSeconds)
    {
        Guard.ThrowIfInvalid(Validate(dailySyncTime, failureThresholdPercent, delayBetweenRequestsMs, requestTimeoutSeconds));

        IsDailySyncEnabled = isDailySyncEnabled;
        DailySyncTime = dailySyncTime;
        FailureThresholdPercent = failureThresholdPercent;
        DelayBetweenRequestsMs = delayBetweenRequestsMs;
        RequestTimeoutSeconds = requestTimeoutSeconds;
    }

    private static void AddIfOutOfRange(List<SyncSettingsError> errors, SyncSettingsErrorCode code, int value, int minimum, int maximum)
    {
        if (value < minimum || value > maximum)
        {
            errors.Add(new SyncSettingsError(code, value.ToString(CultureInfo.InvariantCulture)));
        }
    }
}
