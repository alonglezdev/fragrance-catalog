using FragranceCatalog.Application.Settings;
using FragranceCatalog.Domain.Sync;
using Hangfire;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>Keeps the Hangfire recurring job of the daily sync in line with <see cref="SyncSettings"/>.</summary>
/// <param name="recurringJobs">Hangfire recurring job registry.</param>
internal sealed class HangfireSyncScheduler(IRecurringJobManager recurringJobs) : ISyncScheduler
{
    /// <summary>Identifier of the daily sync in Hangfire; updating it replaces the previous schedule.</summary>
    public const string DailySyncJobId = "daily-supplier-sync";

    /// <inheritdoc />
    public Task ApplyScheduleAsync(SyncSettings settings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(settings);

        if (!settings.IsDailySyncEnabled)
        {
            recurringJobs.RemoveIfExists(DailySyncJobId);
            return Task.CompletedTask;
        }

        var options = new RecurringJobOptions { TimeZone = TimeZoneInfo.FindSystemTimeZoneById(settings.TimeZoneId) };
        recurringJobs.AddOrUpdate<SupplierSyncJob>(
            DailySyncJobId,
            job => job.RunAsync(SyncTrigger.Scheduled, CancellationToken.None),
            Cron.Daily(settings.DailySyncTime.Hour, settings.DailySyncTime.Minute),
            options);
        return Task.CompletedTask;
    }
}
