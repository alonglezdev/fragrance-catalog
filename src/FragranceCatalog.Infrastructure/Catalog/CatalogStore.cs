using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Store;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Infrastructure.Catalog;

/// <summary>Reads the public catalog with EF Core. Every product query starts from <see cref="VisibleProducts"/>, the one place that decides what customers see.</summary>
/// <param name="dbContext">Unit of work of the request.</param>
internal sealed class CatalogStore(FragranceCatalogDbContext dbContext) : ICatalogStore
{
    private IQueryable<Product> VisibleProducts =>
        dbContext.Products.AsNoTracking().Where(product => product.IsAvailable && !product.IsDiscontinued && !product.IsHidden);

    /// <inheritdoc />
    public async Task<IReadOnlyList<CatalogProductRecord>> ListVisibleProductsAsync(CatalogProductFilter filter, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(filter);

        return await ToRecords(ApplyFilter(VisibleProducts, filter)).ToListAsync(cancellationToken);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<CatalogProductRecord>> ListFeaturedProductsAsync(CancellationToken cancellationToken)
    {
        var records = await ToRecords(VisibleProducts.Where(product => product.IsFeatured)).ToListAsync(cancellationToken);
        return records.OrderBy(record => record.Name, StringComparer.OrdinalIgnoreCase).ToList();
    }

    /// <inheritdoc />
    public Task<DateTimeOffset?> FindFirstSuccessfulSyncFinishedAtAsync(CancellationToken cancellationToken) =>
        dbContext.SyncRuns.AsNoTracking()
            .Where(run => run.Status == SyncStatus.Succeeded)
            .MinAsync(run => run.FinishedAt, cancellationToken);

    /// <inheritdoc />
    public async Task<IReadOnlyList<CatalogProductRecord>> ListNewestVisibleProductsAsync(DateTimeOffset createdAfter, int count, CancellationToken cancellationToken)
    {
        var createdAfterUtc = createdAfter.ToUniversalTime();
        var newestIds = await VisibleProducts
            .Where(product => product.CreatedAt > createdAfterUtc)
            .OrderByDescending(product => product.CreatedAt)
            .ThenBy(product => product.Name)
            .ThenBy(product => product.Id)
            .Take(count)
            .Select(product => product.Id)
            .ToListAsync(cancellationToken);
        var records = await ToRecords(VisibleProducts.Where(product => newestIds.Contains(product.Id))).ToDictionaryAsync(record => record.Id, cancellationToken);
        return newestIds.Select(id => records[id]).ToList();
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<BrandProductCount>> ListBrandProductCountsAsync(CancellationToken cancellationToken) =>
        await (
            from brand in dbContext.Brands.AsNoTracking()
            let visibleProductCount = VisibleProducts.Count(product => product.BrandId == brand.Id)
            where visibleProductCount > 0
            select new BrandProductCount(brand.Slug, brand.Name, visibleProductCount))
            .ToListAsync(cancellationToken);

    /// <inheritdoc />
    public async Task<CatalogProductDetails?> FindVisibleProductAsync(Slug slug, CancellationToken cancellationToken)
    {
        var record = await ToRecords(VisibleProducts.Where(product => product.Slug == slug)).SingleOrDefaultAsync(cancellationToken);
        if (record is null)
        {
            return null;
        }

        var details = await VisibleProducts
            .Where(product => product.Id == record.Id)
            .Select(product => new
            {
                product.Description,
                ImageUrls = product.Images.OrderBy(image => image.SortOrder).Select(image => image.Url).ToList(),
            })
            .SingleAsync(cancellationToken);
        return new CatalogProductDetails(record, details.Description, details.ImageUrls);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<RelatedProductCandidate>> ListRelatedCandidatesAsync(CatalogProductRecord product, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(product);

        var candidates = VisibleProducts.Where(candidate => candidate.Gender == product.Gender || candidate.BrandId == product.BrandId);
        var records = await ToRecords(candidates).ToListAsync(cancellationToken);
        var descriptions = await candidates.ToDictionaryAsync(candidate => candidate.Id, candidate => candidate.Description, cancellationToken);
        return records.Select(record => new RelatedProductCandidate(record, descriptions[record.Id])).ToList();
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<Brand>> ListBrandsWithVisibleProductsAsync(CancellationToken cancellationToken) =>
        await dbContext.Brands.AsNoTracking()
            .Where(brand => VisibleProducts.Any(product => product.BrandId == brand.Id))
            .OrderBy(brand => brand.Name)
            .ToListAsync(cancellationToken);

    /// <inheritdoc />
    public Task<StoreSettings> GetStoreSettingsAsync(CancellationToken cancellationToken) =>
        dbContext.StoreSettings.AsNoTracking().SingleAsync(cancellationToken);

    private IQueryable<Product> ApplyFilter(IQueryable<Product> products, CatalogProductFilter filter)
    {
        products = products.WhereNameOrBrandHasEveryWord(dbContext.Brands, filter.Search);

        if (filter.BrandSlug is { } brandSlug)
        {
            products = products.Where(product => dbContext.Brands.Any(brand => brand.Id == product.BrandId && brand.Slug == brandSlug));
        }

        if (filter.Gender is { } gender)
        {
            products = products.Where(product => product.Gender == gender);
        }

        return products;
    }

    private IQueryable<CatalogProductRecord> ToRecords(IQueryable<Product> products) =>
        from product in products
        join brand in dbContext.Brands on product.BrandId equals brand.Id
        let currentPrice = product.SupplierPrices.OrderByDescending(price => price.CapturedAt).First()
        select new CatalogProductRecord(
            product.Id,
            product.Slug,
            product.Name,
            product.BrandId,
            brand.Name,
            brand.Slug,
            product.Gender,
            product.SizeMl,
            currentPrice.SalePrice ?? currentPrice.RegularPrice,
            product.Images.OrderBy(image => image.SortOrder).Select(image => image.Url).FirstOrDefault());
}
