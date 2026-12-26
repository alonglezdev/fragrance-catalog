using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Alerts;

internal static class AlertReviewRequestRules
{
    public static List<Error> FindErrors(List<AlertKeyDto> keys)
    {
        if (keys.Count == 0)
        {
            return [AlertErrors.EmptyReview()];
        }

        if (keys.Count > ReviewPricingAlerts.MaxAlertCount)
        {
            return [AlertErrors.ReviewTooLarge(ReviewPricingAlerts.MaxAlertCount)];
        }

        return keys
            .Select((key, position) => (key, position))
            .Where(candidate => !Enum.IsDefined(candidate.key.Kind))
            .Select(unknown => AlertErrors.UnknownKind(unknown.key.Kind, unknown.position))
            .ToList();
    }
}
