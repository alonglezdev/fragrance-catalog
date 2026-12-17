using FragranceCatalog.Application.Settings;
using FragranceCatalog.Domain.Sync;
using Hangfire;
using Microsoft.Extensions.Options;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>
/// Keeps the Hangfire recurring job of the daily sync in line with <see cref="SyncSettings"/>. When the environment turns the job off
/// (<see cref="SyncJobOptions.ScheduleDailyJob"/>), it is removed instead, including one left by an earlier start.
/// </summary>
/// <param name="recurringJobs">Hangfire recurring job registry.</param>
/// <param name="options">Whether this environment schedules the daily job at all.</param>
internal sealed class HangfireSyncScheduler(IRecurringJobManager recurringJobs, IOptions<SyncJobOptions> options) : ISyncScheduler
{
    /// <summary>Identifier of the daily sync in Hangfire; updating it replaces the previous schedule.</summary>
    public const string DailySyncJobId = "daily-supplier-sync";

    /// <inheritdoc />
    public bool IsDailyJobAllowed => options.Value.ScheduleDailyJob;

    /// <inheritdoc />
    public Task ApplyScheduleAsync(SyncSettings settings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(settings);

        if (!IsDailyJobAllowed || !settings.IsDailySyncEnabled)
        {
            recurringJobs.RemoveIfExists(DailySyncJobId);
            return Task.CompletedTask;
        }

        var jobOptions = new RecurringJobOptions { TimeZone = TimeZoneInfo.FindSystemTimeZoneById(SyncSettings.TimeZoneId) };
        recurringJobs.AddOrUpdate<SupplierSyncJob>(
            DailySyncJobId,
            job => job.RunAsync(SyncTrigger.Scheduled, CancellationToken.None),
            Cron.Daily(settings.DailySyncTime.Hour, settings.DailySyncTime.Minute),
            jobOptions);
        return Task.CompletedTask;
    }
}
