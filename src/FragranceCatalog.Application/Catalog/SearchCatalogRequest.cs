using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>What a customer asks of the public product list.</summary>
/// <param name="Search">Words that must all appear in the product or brand name, in any order and ignoring case and accents, since many supplier names omit the brand; null for all.</param>
/// <param name="BrandSlug">Only this brand, or null for all.</param>
/// <param name="Gender">Only this audience, or null for all.</param>
/// <param name="MinPrice">Lowest sale price, inclusive, or null for no limit.</param>
/// <param name="MaxPrice">Highest sale price, inclusive, or null for no limit.</param>
/// <param name="IsOnSaleOnly">Only products the store has on offer, that is, with a crossed-out price.</param>
/// <param name="IsGiftSetOnly">Only gift sets, several pieces sold together, recognized from the product name.</param>
/// <param name="Sort">Order of the results.</param>
/// <param name="Page">Page to return, starting at 1.</param>
/// <param name="PageSize">Products per page.</param>
public sealed record SearchCatalogRequest(
    string? Search = null,
    string? BrandSlug = null,
    Gender? Gender = null,
    decimal? MinPrice = null,
    decimal? MaxPrice = null,
    bool IsOnSaleOnly = false,
    bool IsGiftSetOnly = false,
    CatalogSort Sort = CatalogSort.Name,
    int Page = SearchCatalogRequest.FirstPage,
    int PageSize = SearchCatalogRequest.DefaultPageSize)
{
    /// <summary>Number of the first page.</summary>
    public const int FirstPage = 1;

    /// <summary>Products per page when the request does not say.</summary>
    public const int DefaultPageSize = 24;

    /// <summary>Most products a page may ask for, so one request cannot return the whole catalog.</summary>
    public const int MaxPageSize = 100;
}
