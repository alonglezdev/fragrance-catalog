using FragranceCatalog.Application.Settings;

namespace FragranceCatalog.Application.Sync;

/// <summary>
/// Says whether the daily sync will run and when, from the stored settings and from whether this environment schedules the
/// daily job, so the panel never shows a sync that will not happen.
/// </summary>
/// <param name="store">Settings data.</param>
/// <param name="scheduler">Whether the daily job may run here.</param>
/// <param name="timeProvider">Instant the next run is counted from.</param>
public sealed class GetSyncSchedule(ISettingsStore store, ISyncScheduler scheduler, TimeProvider timeProvider)
{
    /// <summary>Reads the schedule of the daily sync.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<SyncScheduleDto> ExecuteAsync(CancellationToken cancellationToken)
    {
        var settings = await store.GetSyncSettingsAsync(cancellationToken);
        var isDailySyncOn = settings.IsDailySyncEnabled && scheduler.IsDailyJobAllowed;
        var nextRunAt = isDailySyncOn ? settings.NextDailySyncAfter(timeProvider.GetUtcNow()) : (DateTimeOffset?)null;
        return new SyncScheduleDto(isDailySyncOn, settings.DailySyncTime, nextRunAt?.ToUniversalTime());
    }
}
