namespace FragranceCatalog.Application.Sync;

/// <summary>Whether the sync the panel follows is still waiting for the job server or already working.</summary>
public enum CurrentSyncStatus
{
    /// <summary>Queued in the job server; it has no run yet, so there is no progress to show.</summary>
    Queued,

    /// <summary>Working, with a run that reports its stage and counts.</summary>
    Running,
}
