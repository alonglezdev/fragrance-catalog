using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Application.Catalog;

/// <summary>The data of the public catalog. Every product it returns is available, not discontinued and not hidden.</summary>
public interface ICatalogStore
{
    /// <summary>Reads the visible products matching the filters.</summary>
    /// <param name="filter">The filters.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<CatalogProductRecord>> ListVisibleProductsAsync(CatalogProductFilter filter, CancellationToken cancellationToken);

    /// <summary>Reads the visible products the administrator featured.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<CatalogProductRecord>> ListFeaturedProductsAsync(CancellationToken cancellationToken);

    /// <summary>
    /// Reads the instant the first successful sync finished, or returns null if none has. That sync imported the whole
    /// supplier catalog at once, so its products are not new to customers.
    /// </summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<DateTimeOffset?> FindFirstSuccessfulSyncFinishedAtAsync(CancellationToken cancellationToken);

    /// <summary>Reads the visible products created after an instant, the newest first; products created together come by name.</summary>
    /// <param name="createdAfter">Only products created after this instant, exclusive.</param>
    /// <param name="count">Most products to return.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<CatalogProductRecord>> ListNewestVisibleProductsAsync(DateTimeOffset createdAfter, int count, CancellationToken cancellationToken);

    /// <summary>Reads every brand with at least one visible product, with how many it has, in no particular order.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<BrandProductCount>> ListBrandProductCountsAsync(CancellationToken cancellationToken);

    /// <summary>Reads a visible product, or returns null if it does not exist or customers must not see it.</summary>
    /// <param name="slug">Public URL identifier.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<CatalogProductDetails?> FindVisibleProductAsync(Slug slug, CancellationToken cancellationToken);

    /// <summary>
    /// Reads the visible products that share the audience or the brand of <paramref name="product"/>, with their
    /// descriptions, so the related perfumes can be chosen by olfactory family. It may include the product itself.
    /// </summary>
    /// <param name="product">The product being viewed.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<RelatedProductCandidate>> ListRelatedCandidatesAsync(CatalogProductRecord product, CancellationToken cancellationToken);

    /// <summary>Reads the brands with at least one visible product, so a customer never lands on an empty brand.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<Brand>> ListBrandsWithVisibleProductsAsync(CancellationToken cancellationToken);

    /// <summary>Reads the store name, number and message.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<StoreSettings> GetStoreSettingsAsync(CancellationToken cancellationToken);
}
