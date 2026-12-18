using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Tests.Alerts;

internal sealed class FakePricingAlertStore : IPricingAlertStore
{
    public List<AlertProduct> Products { get; } = [];

    public List<CostChange> CostChanges { get; } = [];

    public List<AlertReview> Reviews { get; } = [];

    public int SaveCount { get; private set; }

    public Task<IReadOnlyList<AlertProduct>> GetAlertProductsAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<AlertProduct>>(Products);

    public Task<IReadOnlyList<CostChange>> GetCostChangesOfLastSyncAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<CostChange>>(CostChanges);

    public Task<IReadOnlyList<AlertReview>> GetReviewsAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<AlertReview>>(Reviews.ToList());

    public Task<IReadOnlyList<AlertReview>> FindReviewsForUpdateAsync(IReadOnlyCollection<Guid> productIds, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<AlertReview>>(Reviews.Where(review => productIds.Contains(review.ProductId)).ToList());

    public void AddReview(AlertReview review) => Reviews.Add(review);

    public void RemoveReview(AlertReview review) => Reviews.Remove(review);

    public Task SaveChangesAsync(CancellationToken cancellationToken)
    {
        SaveCount++;
        return Task.CompletedTask;
    }
}
