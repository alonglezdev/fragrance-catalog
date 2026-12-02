namespace FragranceCatalog.Application.Catalog;

/// <summary>One page of the public product list.</summary>
/// <param name="Items">Products of this page.</param>
/// <param name="TotalCount">Products matching the search across all pages.</param>
/// <param name="Page">This page, starting at 1.</param>
/// <param name="PageSize">Products per page.</param>
/// <param name="TotalPages">Pages available.</param>
public sealed record CatalogPageDto(IReadOnlyList<CatalogProductDto> Items, int TotalCount, int Page, int PageSize, int TotalPages);
