using System.Globalization;
using FragranceCatalog.Application.Common;
using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Alerts;

/// <summary>Errors of marking alerts as reviewed.</summary>
public static class AlertErrors
{
    /// <summary>Code of a review without any alert.</summary>
    public const string EmptyAlertReview = nameof(EmptyAlertReview);

    /// <summary>Code of a review with more alerts than one request may mark.</summary>
    public const string AlertReviewTooLarge = nameof(AlertReviewTooLarge);

    /// <summary>Code of an alert kind the panel does not know.</summary>
    public const string UnknownAlertKind = nameof(UnknownAlertKind);

    /// <summary>Code of an alert that no longer exists, because its data changed or the perfume left the catalog.</summary>
    public const string AlertNotFound = nameof(AlertNotFound);

    /// <summary>Error for a review without any alert.</summary>
    public static Error EmptyReview() => new(EmptyAlertReview, ErrorKind.Validation);

    /// <summary>Error for a review with too many alerts.</summary>
    /// <param name="maxAlertCount">Most alerts one request may mark, for the message.</param>
    public static Error ReviewTooLarge(int maxAlertCount) =>
        new(AlertReviewTooLarge, ErrorKind.Validation, maxAlertCount.ToString(CultureInfo.InvariantCulture));

    /// <summary>Error for an alert kind the panel does not know.</summary>
    /// <param name="kind">The kind received.</param>
    /// <param name="position">Place of the alert in the request.</param>
    public static Error UnknownKind(PricingAlertKind kind, int position) =>
        new(UnknownAlertKind, ErrorKind.Validation, kind.ToString(), position);

    /// <summary>Error for an alert that is not among today's alerts.</summary>
    /// <param name="productId">Perfume of the alert.</param>
    /// <param name="position">Place of the alert in the request.</param>
    public static Error NotFound(Guid productId, int position) =>
        Error.NotFound(AlertNotFound, productId) with { Position = position };
}
