using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Alerts;

/// <summary>
/// Takes back reviews the administrator just made, for the "Deshacer" of the panel: the alerts are pending again. An
/// alert without a review is skipped, so undoing twice is harmless. Answers with the alerts pending afterwards, for the
/// counter of the navigation.
/// </summary>
public sealed class UndoPricingAlertReviews(PricingAlertFinder finder, IPricingAlertStore store)
{
    /// <summary>Removes the reviews of the alerts.</summary>
    /// <param name="request">Alerts whose review to take back.</param>
    /// <param name="cancellationToken">Cancels the queries and the save.</param>
    public async Task<Result<PendingAlertCountDto>> ExecuteAsync(AlertReviewRequest request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        var keys = request.Alerts.Distinct().ToList();
        if (AlertReviewRequestRules.FindErrors(keys) is { Count: > 0 } requestErrors)
        {
            return Result.Failure<PendingAlertCountDto>(requestErrors);
        }

        var undone = keys.ToHashSet();
        var reviews = await store.FindReviewsForUpdateAsync(undone.Select(key => key.ProductId).ToHashSet(), cancellationToken);
        foreach (var review in reviews.Where(review => undone.Contains(new AlertKeyDto(review.ProductId, review.Kind))))
        {
            store.RemoveReview(review);
        }

        await store.SaveChangesAsync(cancellationToken);
        var alerts = await finder.FindAsync(cancellationToken);
        return Result.Success(new PendingAlertCountDto(alerts.PendingCount));
    }
}
