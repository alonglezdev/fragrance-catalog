using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>
/// Public product list. Price filters, the offer and gift set filters and order work on the calculated price, so all matching products are
/// priced in memory before paging; the spec accepts this for a catalog of this size.
/// </summary>
/// <param name="store">Catalog data.</param>
/// <param name="reader">Pricing configuration.</param>
/// <param name="timeProvider">Instant the prices are calculated for.</param>
public sealed class SearchCatalog(ICatalogStore store, IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>Validates the request, reporting every problem together, and returns the requested page. A page past the end is empty, not an error.</summary>
    /// <param name="request">What the customer asks for.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<Result<CatalogPageDto>> ExecuteAsync(SearchCatalogRequest request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        var errors = FindErrors(request);
        if (errors.Count > 0)
        {
            return Result.Failure<CatalogPageDto>(errors);
        }

        var pricing = await LoadPricingAsync(cancellationToken);
        var records = await store.ListVisibleProductsAsync(ToFilter(request), cancellationToken);
        var pricedProducts = records
            .Select(record => (Record: record, Quote: pricing.QuoteOf(record)))
            .Where(product => IsWithinPriceRange(product.Quote.SalePrice, request))
            .Where(product => !request.IsOnSaleOnly || product.Quote.CompareAtPrice is not null)
            .Where(product => !request.IsGiftSetOnly || IsGiftSet(product.Record));

        var sortedProducts = Sort(pricedProducts, request.Sort).ToList();
        var items = sortedProducts
            .Skip((request.Page - SearchCatalogRequest.FirstPage) * request.PageSize)
            .Take(request.PageSize)
            .Select(product => pricing.ToDto(product.Record, product.Quote))
            .ToList();
        var totalPages = (int)Math.Ceiling(sortedProducts.Count / (decimal)request.PageSize);
        return Result.Success(new CatalogPageDto(items, sortedProducts.Count, request.Page, request.PageSize, totalPages));
    }

    private static bool IsGiftSet(CatalogProductRecord record) => ProductGiftSet.Of(record.Name, record.BrandName).IsGiftSet;

    private static bool IsWithinPriceRange(decimal price, SearchCatalogRequest request) =>
        price >= (request.MinPrice ?? decimal.MinValue) && price <= (request.MaxPrice ?? decimal.MaxValue);

    private static List<Error> FindErrors(SearchCatalogRequest request)
    {
        var errors = new List<Error>();
        AddIf(errors, request.Page < SearchCatalogRequest.FirstPage, CatalogErrors.InvalidPage, request.Page.ToString());
        AddIf(errors, request.PageSize is < 1 or > SearchCatalogRequest.MaxPageSize, CatalogErrors.InvalidPageSize, request.PageSize.ToString());
        AddIf(errors, request.MinPrice < 0m || request.MaxPrice < 0m || request.MinPrice > request.MaxPrice, CatalogErrors.InvalidPriceRange, $"{request.MinPrice}-{request.MaxPrice}");
        AddIf(errors, request.BrandSlug is not null && !Slug.TryParse(request.BrandSlug, out _), CatalogErrors.InvalidBrandSlug, request.BrandSlug);
        AddIf(errors, request.Gender is { } gender && !Enum.IsDefined(gender), CatalogErrors.UnknownGender, request.Gender.ToString());
        AddIf(errors, !Enum.IsDefined(request.Sort), CatalogErrors.UnknownSort, request.Sort.ToString());
        return errors;
    }

    private static void AddIf(List<Error> errors, bool hasProblem, string code, string? value)
    {
        if (hasProblem)
        {
            errors.Add(new Error(code, ErrorKind.Validation, value));
        }
    }

    private static CatalogProductFilter ToFilter(SearchCatalogRequest request)
    {
        Slug.TryParse(request.BrandSlug, out var brandSlug);
        return new CatalogProductFilter(request.Search, brandSlug, request.Gender);
    }

    private static IOrderedEnumerable<(CatalogProductRecord Record, PriceQuote Quote)> Sort(IEnumerable<(CatalogProductRecord Record, PriceQuote Quote)> products, CatalogSort sort)
    {
        var sorted = sort switch
        {
            CatalogSort.PriceAscending => products.OrderBy(product => product.Quote.SalePrice),
            CatalogSort.PriceDescending => products.OrderByDescending(product => product.Quote.SalePrice),
            _ => products.OrderBy(product => product.Record.Name, StringComparer.OrdinalIgnoreCase),
        };

        return sorted
            .ThenBy(product => product.Record.Name, StringComparer.OrdinalIgnoreCase)
            .ThenBy(product => product.Record.Slug.Value, StringComparer.Ordinal);
    }

    private async Task<CatalogPricing> LoadPricingAsync(CancellationToken cancellationToken)
    {
        var configuration = await reader.GetConfigurationAsync(cancellationToken);
        var storeSettings = await store.GetStoreSettingsAsync(cancellationToken);
        return new CatalogPricing(configuration, storeSettings, timeProvider.GetUtcNow());
    }
}
