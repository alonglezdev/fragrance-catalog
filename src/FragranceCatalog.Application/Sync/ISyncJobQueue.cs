namespace FragranceCatalog.Application.Sync;

/// <summary>Hands a sync to the background job server, so the request that asked for it returns right away.</summary>
public interface ISyncJobQueue
{
    /// <summary>
    /// Whether a sync job is waiting in the queue or being processed. Between being queued and starting, a sync has no running run yet,
    /// and the job server may take several seconds to pick it up, so the run history alone does not show it.
    /// </summary>
    bool HasPendingSync();

    /// <summary>Queues one manual sync; it runs as soon as the job server picks it up.</summary>
    void EnqueueManualSync();
}
