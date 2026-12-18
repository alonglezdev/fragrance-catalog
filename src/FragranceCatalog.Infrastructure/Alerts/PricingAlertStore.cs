using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Infrastructure.Alerts;

internal sealed class PricingAlertStore(FragranceCatalogDbContext dbContext) : IPricingAlertStore
{
    private const int CurrentAndPreviousPrices = 2;

    public async Task<IReadOnlyList<AlertProduct>> GetAlertProductsAsync(CancellationToken cancellationToken) =>
        await (
            from product in dbContext.Products.AsNoTracking()
            join brand in dbContext.Brands on product.BrandId equals brand.Id
            where !product.IsDiscontinued
            let currentPrice = product.SupplierPrices.OrderByDescending(price => price.CapturedAt).First()
            orderby product.Name
            select new AlertProduct(
                product.Id,
                product.Name,
                product.BrandId,
                brand.Name,
                product.SizeMl,
                product.Gender,
                currentPrice.SalePrice ?? currentPrice.RegularPrice))
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<CostChange>> GetCostChangesOfLastSyncAsync(CancellationToken cancellationToken)
    {
        var lastRun = await FindLastSucceededRunAsync(cancellationToken);
        if (lastRun is null)
        {
            return [];
        }

        var products = await (
            from product in dbContext.Products.AsNoTracking()
            join brand in dbContext.Brands on product.BrandId equals brand.Id
            where product.SupplierPrices.Any(price => price.CapturedAt >= lastRun.StartedAt && price.CapturedAt <= lastRun.FinishedAt)
            orderby product.Name
            select new
            {
                product.Id,
                product.Name,
                product.BrandId,
                BrandName = brand.Name,
                product.SizeMl,
                product.Gender,
                Costs = product.SupplierPrices
                    .OrderByDescending(price => price.CapturedAt)
                    .Take(CurrentAndPreviousPrices)
                    .Select(price => price.SalePrice ?? price.RegularPrice)
                    .ToList(),
            })
            .ToListAsync(cancellationToken);

        return products
            .Where(product => product.Costs.Count == CurrentAndPreviousPrices)
            .Select(product => new CostChange(
                product.Id,
                product.Name,
                product.BrandId,
                product.BrandName,
                product.SizeMl,
                product.Gender,
                product.Costs[1],
                product.Costs[0]))
            .ToList();
    }

    public async Task<IReadOnlyList<AlertReview>> GetReviewsAsync(CancellationToken cancellationToken) =>
        await dbContext.AlertReviews.AsNoTracking().ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<AlertReview>> FindReviewsForUpdateAsync(IReadOnlyCollection<Guid> productIds, CancellationToken cancellationToken) =>
        await dbContext.AlertReviews.Where(review => productIds.Contains(review.ProductId)).ToListAsync(cancellationToken);

    public void AddReview(AlertReview review) => dbContext.AlertReviews.Add(review);

    public void RemoveReview(AlertReview review) => dbContext.AlertReviews.Remove(review);

    public Task SaveChangesAsync(CancellationToken cancellationToken) => dbContext.SaveChangesAsync(cancellationToken);

    private Task<SyncRun?> FindLastSucceededRunAsync(CancellationToken cancellationToken) =>
        dbContext.SyncRuns.AsNoTracking()
            .Where(run => run.Status == SyncStatus.Succeeded)
            .OrderByDescending(run => run.FinishedAt)
            .FirstOrDefaultAsync(cancellationToken);
}
