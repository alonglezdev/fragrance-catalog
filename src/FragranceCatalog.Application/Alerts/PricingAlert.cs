using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Alerts;

/// <summary>An alert of a perfume as it stands today, with the price that follows from its cost and its review, if any.</summary>
/// <param name="Kind">Why the perfume asks for attention.</param>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Name">Name as the supplier wrote it.</param>
/// <param name="DisplayName">Name customers see.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the perfume.</param>
/// <param name="PieceCount">Number of pieces when it is a gift set, or null when it is a single bottle.</param>
/// <param name="Cost">Current supplier cost.</param>
/// <param name="PreviousCost">Cost before the last update, only for a cost change.</param>
/// <param name="ChangePercent">Signed change of the cost, only for a cost change.</param>
/// <param name="Quote">Price, profit and the rule that sets them, from the current cost.</param>
/// <param name="Fingerprint">What the alert says, to tell whether a review still covers it.</param>
/// <param name="Review">The review that covers what the alert says today, or null while it is pending.</param>
public sealed record PricingAlert(
    PricingAlertKind Kind,
    Guid ProductId,
    string Name,
    string DisplayName,
    string BrandName,
    int? SizeMl,
    Gender Gender,
    int? PieceCount,
    decimal Cost,
    decimal? PreviousCost,
    decimal? ChangePercent,
    PriceQuote Quote,
    string Fingerprint,
    AlertReview? Review)
{
    /// <summary>Whether no administrator has reviewed what the alert says today.</summary>
    public bool IsPending => Review is null;

    /// <summary>Exception of the perfume or of its brand that sets the price, or null under the general profit.</summary>
    public Guid? ExceptionId =>
        Quote.AppliedRule.Type is AppliedRuleType.ProductRule or AppliedRuleType.BrandRule ? Quote.AppliedRule.Id : null;
}
