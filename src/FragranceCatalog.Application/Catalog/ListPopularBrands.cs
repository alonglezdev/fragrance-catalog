namespace FragranceCatalog.Application.Catalog;

/// <summary>Public list of the brands the store offers the most perfumes of, for the home page.</summary>
/// <param name="store">Catalog data.</param>
public sealed class ListPopularBrands(ICatalogStore store)
{
    /// <summary>Most brands the list returns.</summary>
    public const int MaxBrandCount = 12;

    /// <summary>Lists the brands with the most visible perfumes, from most to fewest; brands with the same count come by name.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<IReadOnlyList<PopularBrandDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        var brands = await store.ListBrandProductCountsAsync(cancellationToken);
        return brands
            .OrderByDescending(brand => brand.VisibleProductCount)
            .ThenBy(brand => brand.Name, StringComparer.OrdinalIgnoreCase)
            .ThenBy(brand => brand.Slug.Value, StringComparer.Ordinal)
            .Take(MaxBrandCount)
            .Select(brand => new PopularBrandDto(brand.Slug.Value, brand.Name, brand.VisibleProductCount))
            .ToList();
    }
}
