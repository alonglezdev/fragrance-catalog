using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Application.Tests.Catalog;

internal sealed class FakeCatalogStore : ICatalogStore
{
    public StoreSettings Settings { get; } = StoreSettings.CreateDefault();

    public List<CatalogProductRecord> Products { get; } = [];

    public List<CatalogProductRecord> Featured { get; } = [];

    public List<CatalogProductDetails> Details { get; } = [];

    public List<Brand> Brands { get; } = [];

    public List<RelatedProductCandidate> RelatedCandidates { get; } = [];

    public List<(CatalogProductRecord Record, DateTimeOffset CreatedAt)> CreatedProducts { get; } = [];

    public List<BrandProductCount> BrandCounts { get; } = [];

    public DateTimeOffset? FirstSuccessfulSyncFinishedAt { get; set; }

    public CatalogProductFilter? ReceivedFilter { get; private set; }

    public Task<DateTimeOffset?> FindFirstSuccessfulSyncFinishedAtAsync(CancellationToken cancellationToken) =>
        Task.FromResult(FirstSuccessfulSyncFinishedAt);

    public Task<IReadOnlyList<CatalogProductRecord>> ListNewestVisibleProductsAsync(DateTimeOffset createdAfter, int count, CancellationToken cancellationToken)
    {
        var newest = CreatedProducts
            .Where(product => product.CreatedAt > createdAfter)
            .OrderByDescending(product => product.CreatedAt)
            .ThenBy(product => product.Record.Name, StringComparer.Ordinal)
            .Take(count)
            .Select(product => product.Record)
            .ToList();
        return Task.FromResult<IReadOnlyList<CatalogProductRecord>>(newest);
    }

    public Task<IReadOnlyList<BrandProductCount>> ListBrandProductCountsAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<BrandProductCount>>(BrandCounts);

    public Task<IReadOnlyList<CatalogProductRecord>> ListVisibleProductsAsync(CatalogProductFilter filter, CancellationToken cancellationToken)
    {
        ReceivedFilter = filter;
        return Task.FromResult<IReadOnlyList<CatalogProductRecord>>(Products);
    }

    public Task<IReadOnlyList<CatalogProductRecord>> ListFeaturedProductsAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<CatalogProductRecord>>(Featured);

    public Task<CatalogProductDetails?> FindVisibleProductAsync(Slug slug, CancellationToken cancellationToken) =>
        Task.FromResult(Details.SingleOrDefault(details => details.Product.Slug == slug));

    public Task<IReadOnlyList<RelatedProductCandidate>> ListRelatedCandidatesAsync(CatalogProductRecord product, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<RelatedProductCandidate>>(RelatedCandidates);

    public Task<IReadOnlyList<Brand>> ListBrandsWithVisibleProductsAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Brand>>(Brands);

    public Task<StoreSettings> GetStoreSettingsAsync(CancellationToken cancellationToken) => Task.FromResult(Settings);
}
