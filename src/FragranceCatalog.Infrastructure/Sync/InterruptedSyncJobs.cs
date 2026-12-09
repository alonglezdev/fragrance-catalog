using Hangfire;
using Hangfire.States;
using Microsoft.Extensions.Logging;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>
/// Finds the sync jobs that Hangfire still holds as in progress after a restart. Hangfire would run them again, but nobody asked
/// for that second sync, which would be another full read of the supplier site.
/// It assumes a single API instance hosting the only Hangfire server, so before that server starts no job can really be in progress.
/// </summary>
/// <param name="jobs">Hangfire job client.</param>
/// <param name="storage">Hangfire storage, read through its monitoring API.</param>
/// <param name="logger">Records each job it deletes.</param>
internal sealed partial class InterruptedSyncJobs(IBackgroundJobClient jobs, JobStorage storage, ILogger<InterruptedSyncJobs> logger)
{
    /// <summary>
    /// Deletes the sync jobs left in progress and keeps the ones waiting in the queue, which somebody asked for and have not run yet.
    /// Only call it before the Hangfire server starts.
    /// </summary>
    public void DeleteAll()
    {
        foreach (var jobId in FindInterruptedJobIds())
        {
            if (jobs.Delete(jobId, ProcessingState.StateName))
            {
                LogJobDeleted(jobId);
            }
        }
    }

    private List<string> FindInterruptedJobIds()
    {
        var monitoring = storage.GetMonitoringApi();
        var pageSize = (int)Math.Min(monitoring.ProcessingCount(), int.MaxValue);
        return monitoring.ProcessingJobs(0, pageSize)
            .Where(entry => entry.Value?.Job?.Type == typeof(SupplierSyncJob))
            .Select(entry => entry.Key)
            .ToList();
    }

    [LoggerMessage(Level = LogLevel.Warning, Message = "Sync job {JobId} was in progress when the API stopped and was deleted")]
    private partial void LogJobDeleted(string jobId);
}
