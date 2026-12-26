using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Sync;

/// <summary>The sync history the administrator reads, shaped for the admin panel. Runs come back untracked: nothing read here can be saved.</summary>
public interface ISyncHistoryStore
{
    /// <summary>Whether a run is marked as running, meaning a sync is in progress.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<bool> HasRunningRunAsync(CancellationToken cancellationToken);

    /// <summary>Reads the most recent run marked as running, without its errors, or null when no sync is in progress.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<SyncRun?> FindRunningRunAsync(CancellationToken cancellationToken);

    /// <summary>Reads when the most recent succeeded run ended, or null when none has succeeded.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<DateTimeOffset?> FindLastSucceededAtAsync(CancellationToken cancellationToken);

    /// <summary>Counts every stored run.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<int> CountRunsAsync(CancellationToken cancellationToken);

    /// <summary>Reads one page of runs, most recent first, without their errors.</summary>
    /// <param name="skip">Runs to leave out, counting from the most recent one.</param>
    /// <param name="take">Most runs to return.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<SyncRun>> ListRunsAsync(int skip, int take, CancellationToken cancellationToken);

    /// <summary>Reads one run with its errors, or null when it does not exist.</summary>
    /// <param name="runId">Identifier of the run.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<SyncRun?> FindRunAsync(Guid runId, CancellationToken cancellationToken);

    /// <summary>Finds the catalog perfumes read from the given supplier pages; pages that belong to no perfume are left out.</summary>
    /// <param name="sourceUrls">Supplier pages that failed.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<SyncErrorProduct>> FindProductsBySourceUrlAsync(IReadOnlyCollection<string> sourceUrls, CancellationToken cancellationToken);
}
