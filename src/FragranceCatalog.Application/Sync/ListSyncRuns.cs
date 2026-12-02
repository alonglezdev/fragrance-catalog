using System.Globalization;
using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Sync;

/// <summary>The sync history of the admin panel, most recent first. A page past the end is empty, not an error.</summary>
/// <param name="history">Sync history.</param>
public sealed class ListSyncRuns(ISyncHistoryStore history)
{
    /// <summary>Validates the paging, reporting every problem together, and returns the requested page.</summary>
    /// <param name="request">Page to return.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<Result<SyncRunPageDto>> ExecuteAsync(ListSyncRunsRequest request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        var errors = FindErrors(request);
        if (errors.Count > 0)
        {
            return Result.Failure<SyncRunPageDto>(errors);
        }

        var totalCount = await history.CountRunsAsync(cancellationToken);
        var skip = (request.Page - ListSyncRunsRequest.FirstPage) * request.PageSize;
        var runs = await history.ListRunsAsync(skip, request.PageSize, cancellationToken);
        var totalPages = (int)Math.Ceiling(totalCount / (decimal)request.PageSize);
        return Result.Success(new SyncRunPageDto(runs.Select(SyncRunDto.From).ToList(), totalCount, request.Page, request.PageSize, totalPages));
    }

    private static List<Error> FindErrors(ListSyncRunsRequest request)
    {
        var errors = new List<Error>();
        if (request.Page < ListSyncRunsRequest.FirstPage)
        {
            errors.Add(new Error(SyncErrors.InvalidPage, ErrorKind.Validation, request.Page.ToString(CultureInfo.InvariantCulture)));
        }

        if (request.PageSize is < 1 or > ListSyncRunsRequest.MaxPageSize)
        {
            errors.Add(new Error(SyncErrors.InvalidPageSize, ErrorKind.Validation, request.PageSize.ToString(CultureInfo.InvariantCulture)));
        }

        return errors;
    }
}
