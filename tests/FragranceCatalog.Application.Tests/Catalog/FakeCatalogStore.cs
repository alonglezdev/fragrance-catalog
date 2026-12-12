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

    public CatalogProductFilter? ReceivedFilter { get; private set; }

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
