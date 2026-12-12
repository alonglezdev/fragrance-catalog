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
