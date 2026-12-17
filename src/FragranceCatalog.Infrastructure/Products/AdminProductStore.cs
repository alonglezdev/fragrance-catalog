using FragranceCatalog.Application.Products;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Infrastructure.Products;

/// <summary>Reads and changes products for the admin panel with EF Core.</summary>
/// <param name="dbContext">Unit of work of the request.</param>
internal sealed class AdminProductStore(FragranceCatalogDbContext dbContext) : IAdminProductStore
{
    /// <inheritdoc />
    public async Task<IReadOnlyList<AdminProductRecord>> ListAsync(AdminProductFilter filter, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(filter);

        var matchingProducts = dbContext.Products.AsNoTracking().WhereNameOrBrandHasEveryWord(dbContext.Brands, filter.Search);
        return await (
            from product in matchingProducts
            join brand in dbContext.Brands on product.BrandId equals brand.Id
            where filter.IncludeDiscontinued || !product.IsDiscontinued
            where filter.BrandId == null || product.BrandId == filter.BrandId
            let currentPrice = product.SupplierPrices.OrderByDescending(price => price.CapturedAt).First()
            orderby product.Name
            select new AdminProductRecord(
                product.Id,
                product.Name,
                product.BrandId,
                brand.Name,
                product.Gender,
                product.SizeMl,
                currentPrice.SalePrice ?? currentPrice.RegularPrice,
                product.IsAvailable,
                product.IsHidden,
                product.IsFeatured,
                product.IsDiscontinued,
                product.Images.OrderBy(image => image.SortOrder).Select(image => image.Url).FirstOrDefault()))
            .ToListAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<Brand>> ListBrandsAsync(CancellationToken cancellationToken) =>
        await dbContext.Brands.AsNoTracking().OrderBy(brand => brand.Name).ToListAsync(cancellationToken);

    /// <inheritdoc />
    public Task<Product?> FindForUpdateAsync(Guid productId, CancellationToken cancellationToken) =>
        dbContext.Products.SingleOrDefaultAsync(product => product.Id == productId, cancellationToken);

    /// <inheritdoc />
    public async Task<IReadOnlyList<Product>> FindManyForUpdateAsync(IReadOnlyCollection<Guid> productIds, CancellationToken cancellationToken) =>
        await dbContext.Products.Where(product => productIds.Contains(product.Id)).ToListAsync(cancellationToken);

    /// <inheritdoc />
    public Task SaveChangesAsync(CancellationToken cancellationToken) => dbContext.SaveChangesAsync(cancellationToken);
}
