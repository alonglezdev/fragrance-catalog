namespace FragranceCatalog.Application.Catalog;

/// <summary>Public list of brands with something to show.</summary>
/// <param name="store">Catalog data.</param>
public sealed class ListBrands(ICatalogStore store)
{
    /// <summary>Lists, by name, the brands that have at least one product customers can see.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<IReadOnlyList<CatalogBrandDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        var brands = await store.ListBrandsWithVisibleProductsAsync(cancellationToken);
        return brands.Select(brand => new CatalogBrandDto(brand.Slug.Value, brand.Name)).ToList();
    }
}
