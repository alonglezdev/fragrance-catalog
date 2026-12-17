using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Sync;

/// <summary>The detail of one sync, with the reason of every page that failed and the perfume each page belongs to.</summary>
/// <param name="history">Sync history.</param>
public sealed class GetSyncRun(ISyncHistoryStore history)
{
    /// <summary>Reads the run and its errors, naming the catalog perfume of each failed page when there is one.</summary>
    /// <param name="runId">Identifier of the run.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<Result<SyncRunDetailDto>> ExecuteAsync(Guid runId, CancellationToken cancellationToken)
    {
        var run = await history.FindRunAsync(runId, cancellationToken);
        if (run is null)
        {
            return Result.Failure<SyncRunDetailDto>([SyncErrors.RunNotFound(runId)]);
        }

        var sourceUrls = run.Errors.Select(error => error.Url).Distinct().ToList();
        var products = await history.FindProductsBySourceUrlAsync(sourceUrls, cancellationToken);
        var productsBySourceUrl = products.ToDictionary(product => product.SourceUrl, product => product.Product);
        var errors = run.Errors
            .Select(error => new SyncRunErrorDto(error.Kind, error.Url, error.Message, productsBySourceUrl.GetValueOrDefault(error.Url)))
            .ToList();
        return Result.Success(new SyncRunDetailDto(SyncRunDto.From(run), errors));
    }
}
