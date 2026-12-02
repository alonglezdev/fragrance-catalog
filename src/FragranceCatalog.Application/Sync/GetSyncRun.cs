using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Sync;

/// <summary>The detail of one sync, with the reason of every page that failed.</summary>
/// <param name="history">Sync history.</param>
public sealed class GetSyncRun(ISyncHistoryStore history)
{
    /// <summary>Reads the run and its errors.</summary>
    /// <param name="runId">Identifier of the run.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<Result<SyncRunDetailDto>> ExecuteAsync(Guid runId, CancellationToken cancellationToken)
    {
        var run = await history.FindRunAsync(runId, cancellationToken);
        if (run is null)
        {
            return Result.Failure<SyncRunDetailDto>([SyncErrors.RunNotFound(runId)]);
        }

        var errors = run.Errors.Select(error => new SyncRunErrorDto(error.Url, error.Message)).ToList();
        return Result.Success(new SyncRunDetailDto(SyncRunDto.From(run), errors));
    }
}
