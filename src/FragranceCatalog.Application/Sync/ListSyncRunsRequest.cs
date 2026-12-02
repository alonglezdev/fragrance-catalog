namespace FragranceCatalog.Application.Sync;

/// <summary>Which page of the sync history the administrator asks for.</summary>
/// <param name="Page">Page to return, starting at 1.</param>
/// <param name="PageSize">Runs per page.</param>
public sealed record ListSyncRunsRequest(int Page = ListSyncRunsRequest.FirstPage, int PageSize = ListSyncRunsRequest.DefaultPageSize)
{
    /// <summary>Number of the first page.</summary>
    public const int FirstPage = 1;

    /// <summary>Runs per page when the request does not say.</summary>
    public const int DefaultPageSize = 20;

    /// <summary>Most runs a page may ask for.</summary>
    public const int MaxPageSize = 100;
}
