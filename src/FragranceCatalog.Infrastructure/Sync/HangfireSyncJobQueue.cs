using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;
using Hangfire;
using Hangfire.Common;
using Hangfire.States;
using Hangfire.Storage;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>Queues manual syncs as Hangfire jobs, the same job the daily schedule uses, and reads Hangfire's queue to see whether one is pending.</summary>
/// <param name="jobs">Hangfire job client.</param>
/// <param name="storage">Hangfire storage, read through its monitoring API.</param>
internal sealed class HangfireSyncJobQueue(IBackgroundJobClient jobs, JobStorage storage) : ISyncJobQueue
{
    private const string SyncQueue = EnqueuedState.DefaultQueue;

    /// <summary>Looks at queued jobs, jobs a worker has taken but not started, and jobs in progress.</summary>
    public bool HasPendingSync()
    {
        var monitoring = storage.GetMonitoringApi();
        var enqueued = monitoring.EnqueuedJobs(SyncQueue, 0, PageSizeFor(monitoring.EnqueuedCount(SyncQueue))).Select(entry => entry.Value.Job);
        var fetched = monitoring.FetchedJobs(SyncQueue, 0, PageSizeFor(monitoring.FetchedCount(SyncQueue))).Select(entry => entry.Value.Job);
        var processing = monitoring.ProcessingJobs(0, PageSizeFor(monitoring.ProcessingCount())).Select(entry => entry.Value.Job);
        return enqueued.Concat(fetched).Concat(processing).Any(IsSyncJob);
    }

    /// <inheritdoc />
    public void EnqueueManualSync() =>
        jobs.Enqueue<SupplierSyncJob>(job => job.RunAsync(SyncTrigger.Manual, CancellationToken.None));

    private static int PageSizeFor(long count) => (int)Math.Min(count, int.MaxValue);

    private static bool IsSyncJob(Job? job) => job?.Type == typeof(SupplierSyncJob);
}
