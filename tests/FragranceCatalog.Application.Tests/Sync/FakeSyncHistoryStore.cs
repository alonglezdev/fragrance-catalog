using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Tests.Sync;

internal sealed class FakeSyncHistoryStore : ISyncHistoryStore, ISyncJobQueue
{
    public List<SyncRun> Runs { get; } = [];

    public int EnqueuedSyncCount { get; private set; }

    public bool IsSyncQueued { get; set; }

    public (int Skip, int Take)? ReceivedPaging { get; private set; }

    public Task<bool> HasRunningRunAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Runs.Any(run => run.Status == SyncStatus.Running));

    public Task<SyncRun?> FindRunningRunAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Runs.Where(run => run.Status == SyncStatus.Running).OrderByDescending(run => run.StartedAt).FirstOrDefault());

    public Task<int> CountRunsAsync(CancellationToken cancellationToken) => Task.FromResult(Runs.Count);

    public Task<IReadOnlyList<SyncRun>> ListRunsAsync(int skip, int take, CancellationToken cancellationToken)
    {
        ReceivedPaging = (skip, take);
        return Task.FromResult<IReadOnlyList<SyncRun>>(Runs.OrderByDescending(run => run.StartedAt).Skip(skip).Take(take).ToList());
    }

    public Task<SyncRun?> FindRunAsync(Guid runId, CancellationToken cancellationToken) =>
        Task.FromResult(Runs.SingleOrDefault(run => run.Id == runId));

    public bool HasPendingSync() => IsSyncQueued;

    public void EnqueueManualSync() => EnqueuedSyncCount++;
}
