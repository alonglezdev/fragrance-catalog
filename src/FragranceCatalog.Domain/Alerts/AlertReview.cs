using FragranceCatalog.Domain.Common;

namespace FragranceCatalog.Domain.Alerts;

/// <summary>
/// An administrator saying she already looked at the alert of a perfume, so it stops counting as pending. It keeps the
/// data the alert showed, and who reviewed it and when, because two people manage the store.
/// </summary>
public sealed class AlertReview
{
    private AlertReview(Guid id, Guid productId, PricingAlertKind kind, string fingerprint, string reviewedBy, DateTimeOffset reviewedAt)
    {
        Id = id;
        ProductId = productId;
        Kind = kind;
        Fingerprint = fingerprint;
        ReviewedBy = reviewedBy;
        ReviewedAt = reviewedAt;
    }

    /// <summary>Identifier of the review.</summary>
    public Guid Id { get; private set; }

    /// <summary>Perfume whose alert was reviewed.</summary>
    public Guid ProductId { get; private set; }

    /// <summary>Which alert of the perfume was reviewed.</summary>
    public PricingAlertKind Kind { get; private set; }

    /// <summary>What the alert said when it was reviewed; see <see cref="PricingAlertFingerprint"/>.</summary>
    public string Fingerprint { get; private set; }

    /// <summary>Name of the administrator who reviewed it, as the panel greets her.</summary>
    public string ReviewedBy { get; private set; }

    /// <summary>When it was reviewed.</summary>
    public DateTimeOffset ReviewedAt { get; private set; }

    /// <summary>Records the first review of an alert of a perfume.</summary>
    /// <param name="productId">Perfume of the alert.</param>
    /// <param name="kind">Which alert.</param>
    /// <param name="fingerprint">What the alert said.</param>
    /// <param name="reviewedBy">Who reviewed it.</param>
    /// <param name="reviewedAt">When.</param>
    public static AlertReview Create(Guid productId, PricingAlertKind kind, string fingerprint, string reviewedBy, DateTimeOffset reviewedAt)
    {
        Guard.ThrowIfEmpty(productId);
        Guard.ThrowIfUndefined(kind);
        var review = new AlertReview(Guid.CreateVersion7(), productId, kind, string.Empty, string.Empty, reviewedAt);
        review.Renew(fingerprint, reviewedBy, reviewedAt);
        return review;
    }

    /// <summary>Reviews the alert again, now about what it says today.</summary>
    /// <param name="fingerprint">What the alert says now.</param>
    /// <param name="reviewedBy">Who reviewed it.</param>
    /// <param name="reviewedAt">When.</param>
    public void Renew(string fingerprint, string reviewedBy, DateTimeOffset reviewedAt)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(fingerprint);
        ArgumentException.ThrowIfNullOrWhiteSpace(reviewedBy);
        Fingerprint = fingerprint;
        ReviewedBy = reviewedBy.Trim();
        ReviewedAt = reviewedAt.ToUniversalTime();
    }

    /// <summary>Whether this review still covers an alert that now says <paramref name="currentFingerprint"/>.</summary>
    /// <param name="currentFingerprint">What the alert says today.</param>
    public bool Covers(string currentFingerprint) => Fingerprint == currentFingerprint;
}
