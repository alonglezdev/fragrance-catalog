using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Alerts;

/// <summary>Reads what the alerts are about and keeps which ones an administrator already reviewed.</summary>
public interface IPricingAlertStore
{
    /// <summary>Perfumes still in the supplier catalog with their current cost, for the low profit alerts.</summary>
    /// <param name="cancellationToken">Cancels the query.</param>
    Task<IReadOnlyList<AlertProduct>> GetAlertProductsAsync(CancellationToken cancellationToken);

    /// <summary>Perfumes whose cost changed in the last finished update, with the cost before and after.</summary>
    /// <param name="cancellationToken">Cancels the query.</param>
    Task<IReadOnlyList<CostChange>> GetCostChangesOfLastSyncAsync(CancellationToken cancellationToken);

    /// <summary>Every review kept, read-only, to tell reviewed alerts from pending ones.</summary>
    /// <param name="cancellationToken">Cancels the query.</param>
    Task<IReadOnlyList<AlertReview>> GetReviewsAsync(CancellationToken cancellationToken);

    /// <summary>Reviews of these perfumes, tracked so they can be renewed.</summary>
    /// <param name="productIds">Perfumes whose reviews to read.</param>
    /// <param name="cancellationToken">Cancels the query.</param>
    Task<IReadOnlyList<AlertReview>> FindReviewsForUpdateAsync(IReadOnlyCollection<Guid> productIds, CancellationToken cancellationToken);

    /// <summary>Adds the first review of an alert.</summary>
    /// <param name="review">Review to keep.</param>
    void AddReview(AlertReview review);

    /// <summary>Takes back a review, so its alert is pending again.</summary>
    /// <param name="review">Review read with <see cref="FindReviewsForUpdateAsync"/>.</param>
    void RemoveReview(AlertReview review);

    /// <summary>Saves the reviews added, renewed or removed, all together.</summary>
    /// <param name="cancellationToken">Cancels the save.</param>
    Task SaveChangesAsync(CancellationToken cancellationToken);
}
