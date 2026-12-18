using FragranceCatalog.Application.Common;
using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Alerts;

/// <summary>
/// Marks alerts as reviewed by the signed-in administrator, about what each one says today, all of them or none. A
/// review already there is renewed instead of repeated. Answers with the alerts still pending, for the counter.
/// </summary>
public sealed class ReviewPricingAlerts(PricingAlertFinder finder, IPricingAlertStore store, TimeProvider timeProvider)
{
    /// <summary>Most alerts one request may mark; more than every perfume of the catalog with both alerts.</summary>
    public const int MaxAlertCount = 2000;

    /// <summary>Marks the alerts as reviewed.</summary>
    /// <param name="request">Alerts to mark.</param>
    /// <param name="reviewedBy">Name of the administrator, to show among the reviewed alerts.</param>
    /// <param name="cancellationToken">Cancels the queries and the save.</param>
    public async Task<Result<PendingAlertCountDto>> ExecuteAsync(AlertReviewRequest request, string reviewedBy, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentException.ThrowIfNullOrWhiteSpace(reviewedBy);
        var keys = request.Alerts.Distinct().ToList();
        if (FindRequestErrors(keys) is { Count: > 0 } requestErrors)
        {
            return Result.Failure<PendingAlertCountDto>(requestErrors);
        }

        var alerts = await finder.FindAsync(cancellationToken);
        var alertsByKey = alerts.All.ToDictionary(alert => new AlertKeyDto(alert.ProductId, alert.Kind));
        var missingErrors = keys
            .Select((key, position) => (key, position))
            .Where(candidate => !alertsByKey.ContainsKey(candidate.key))
            .Select(missing => AlertErrors.NotFound(missing.key.ProductId, missing.position))
            .ToList();
        if (missingErrors.Count > 0)
        {
            return Result.Failure<PendingAlertCountDto>(missingErrors);
        }

        var reviewed = keys.Select(key => alertsByKey[key]).ToList();
        await SaveReviewsAsync(reviewed, reviewedBy, cancellationToken);
        var stillPending = alerts.All.Count(alert => alert.IsPending && !reviewed.Contains(alert));
        return Result.Success(new PendingAlertCountDto(stillPending));
    }

    private static List<Error> FindRequestErrors(List<AlertKeyDto> keys)
    {
        if (keys.Count == 0)
        {
            return [AlertErrors.EmptyReview()];
        }

        if (keys.Count > MaxAlertCount)
        {
            return [AlertErrors.ReviewTooLarge(MaxAlertCount)];
        }

        return keys
            .Select((key, position) => (key, position))
            .Where(candidate => !Enum.IsDefined(candidate.key.Kind))
            .Select(unknown => AlertErrors.UnknownKind(unknown.key.Kind, unknown.position))
            .ToList();
    }

    private async Task SaveReviewsAsync(List<PricingAlert> alerts, string reviewedBy, CancellationToken cancellationToken)
    {
        var productIds = alerts.Select(alert => alert.ProductId).ToHashSet();
        var existing = await store.FindReviewsForUpdateAsync(productIds, cancellationToken);
        var existingByAlert = existing.ToDictionary(review => (review.ProductId, review.Kind));
        var now = timeProvider.GetUtcNow();
        foreach (var alert in alerts)
        {
            if (existingByAlert.TryGetValue((alert.ProductId, alert.Kind), out var review))
            {
                review.Renew(alert.Fingerprint, reviewedBy, now);
            }
            else
            {
                store.AddReview(AlertReview.Create(alert.ProductId, alert.Kind, alert.Fingerprint, reviewedBy, now));
            }
        }

        await store.SaveChangesAsync(cancellationToken);
    }
}
