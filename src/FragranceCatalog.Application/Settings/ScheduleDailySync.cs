namespace FragranceCatalog.Application.Settings;

/// <summary>Puts the daily sync job in line with the stored settings when the API starts; later changes go through <see cref="UpdateSyncSettings"/>.</summary>
/// <param name="store">Settings data.</param>
/// <param name="scheduler">Daily job.</param>
public sealed class ScheduleDailySync(ISettingsStore store, ISyncScheduler scheduler)
{
    /// <summary>Schedules the daily job, or removes it if the daily sync is off.</summary>
    /// <param name="cancellationToken">Stops the operation.</param>
    public async Task ExecuteAsync(CancellationToken cancellationToken)
    {
        var settings = await store.GetSyncSettingsAsync(cancellationToken);
        await scheduler.ApplyScheduleAsync(settings, cancellationToken);
    }
}
