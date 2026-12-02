namespace FragranceCatalog.Application.Sync;

/// <summary>One page of the sync history.</summary>
/// <param name="Items">Runs of this page, most recent first.</param>
/// <param name="TotalCount">Runs in the whole history.</param>
/// <param name="Page">Number of this page, starting at 1.</param>
/// <param name="PageSize">Runs per page.</param>
/// <param name="TotalPages">Pages in the whole history; zero when there are no runs.</param>
public sealed record SyncRunPageDto(IReadOnlyList<SyncRunDto> Items, int TotalCount, int Page, int PageSize, int TotalPages);
