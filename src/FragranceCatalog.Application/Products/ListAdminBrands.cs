namespace FragranceCatalog.Application.Products;

/// <summary>Lists every brand for the admin panel, so brand pricing rules can be created and filtered by brand.</summary>
/// <param name="store">Product data.</param>
public sealed class ListAdminBrands(IAdminProductStore store)
{
    /// <summary>Lists all brands by name, including those whose products are hidden or discontinued.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<IReadOnlyList<AdminBrandDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        var brands = await store.ListBrandsAsync(cancellationToken);
        return brands
            .Select(brand => new AdminBrandDto(brand.Id, brand.Name, brand.Slug.Value))
            .ToList();
    }
}
