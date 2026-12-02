namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>
/// Per-environment switch of the daily sync job. It sits above the administrator's <c>IsDailySyncEnabled</c>: when it is off the job
/// is never registered, whatever the panel says, so a developer machine does not read the supplier site on schedule.
/// Manual syncs work either way.
/// </summary>
public sealed class SyncJobOptions
{
    /// <summary>Configuration section, for example "Sync:ScheduleDailyJob".</summary>
    public const string SectionName = "Sync";

    /// <summary>Whether the daily job may be registered in Hangfire; true unless an environment turns it off.</summary>
    public bool ScheduleDailyJob { get; set; } = true;
}
