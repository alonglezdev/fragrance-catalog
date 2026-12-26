using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Alerts;

/// <summary>
/// The one place that decides which alerts exist today and which are still pending, so the alert list, the counter of
/// the navigation and the summary never disagree. Prices come from <see cref="PriceCalculator"/> with the current rules.
/// </summary>
public sealed class PricingAlertFinder(IPricingReader reader, IPricingAlertStore store, TimeProvider timeProvider)
{
    private const decimal WholePercent = 100m;
    private const int ChangePercentDecimals = 2;

    /// <summary>Finds every alert of today with its price, its profit and its review.</summary>
    /// <param name="cancellationToken">Cancels the queries.</param>
    public async Task<PricingAlertSet> FindAsync(CancellationToken cancellationToken)
    {
        var configuration = await reader.GetConfigurationAsync(cancellationToken);
        var products = await store.GetAlertProductsAsync(cancellationToken);
        var costChanges = await store.GetCostChangesOfLastSyncAsync(cancellationToken);
        var reviews = await store.GetReviewsAsync(cancellationToken);
        var reviewsByAlert = reviews.ToDictionary(review => (review.ProductId, review.Kind));
        var now = timeProvider.GetUtcNow();

        return new PricingAlertSet(
            FindLowProfit(products, configuration, now, reviewsByAlert),
            FindCostChanges(costChanges, configuration, now, reviewsByAlert),
            configuration.Settings.MinProfit,
            configuration.Settings.CostChangeAlertPercent);
    }

    private static List<PricingAlert> FindLowProfit(
        IReadOnlyList<AlertProduct> products,
        PricingConfiguration configuration,
        DateTimeOffset now,
        Dictionary<(Guid, PricingAlertKind), AlertReview> reviews) =>
        products
            .Select(product => (Product: product, Quote: PriceCalculator.Calculate(product.Cost, product.BrandId, product.ProductId, configuration, now)))
            .Where(priced => priced.Quote.IsLowProfit)
            .Select(priced => ToAlert(
                PricingAlertKind.LowProfit,
                new AlertSubject(priced.Product.ProductId, priced.Product.Name, priced.Product.BrandName, priced.Product.SizeMl, priced.Product.Gender),
                priced.Product.Cost,
                previousCost: null,
                priced.Quote,
                PricingAlertFingerprint.OfLowProfit(priced.Quote.Profit),
                reviews))
            .ToList();

    private static List<PricingAlert> FindCostChanges(
        IReadOnlyList<CostChange> costChanges,
        PricingConfiguration configuration,
        DateTimeOffset now,
        Dictionary<(Guid, PricingAlertKind), AlertReview> reviews) =>
        costChanges
            .Where(change => Math.Abs(ExactChangePercent(change.PreviousCost, change.CurrentCost)) > configuration.Settings.CostChangeAlertPercent)
            .Select(change => ToAlert(
                PricingAlertKind.CostChange,
                new AlertSubject(change.ProductId, change.Name, change.BrandName, change.SizeMl, change.Gender),
                change.CurrentCost,
                change.PreviousCost,
                PriceCalculator.Calculate(change.CurrentCost, change.BrandId, change.ProductId, configuration, now),
                PricingAlertFingerprint.OfCostChange(change.PreviousCost, change.CurrentCost),
                reviews))
            .ToList();

    private static PricingAlert ToAlert(
        PricingAlertKind kind,
        AlertSubject subject,
        decimal cost,
        decimal? previousCost,
        PriceQuote quote,
        string fingerprint,
        Dictionary<(Guid, PricingAlertKind), AlertReview> reviews)
    {
        var review = reviews.GetValueOrDefault((subject.ProductId, kind));
        var coveringReview = review is not null && review.Covers(fingerprint) ? review : null;
        return new PricingAlert(
            kind,
            subject.ProductId,
            subject.Name,
            ProductDisplayName.Of(subject.Name, subject.BrandName, subject.SizeMl, subject.Gender),
            subject.BrandName,
            subject.SizeMl,
            subject.Gender,
            ProductGiftSet.Of(subject.Name, subject.BrandName).PieceCount,
            cost,
            previousCost,
            previousCost is { } before ? ChangePercentOf(before, cost) : null,
            quote,
            fingerprint,
            coveringReview);
    }

    private static decimal ChangePercentOf(decimal previousCost, decimal currentCost) =>
        Math.Round(ExactChangePercent(previousCost, currentCost), ChangePercentDecimals, MidpointRounding.AwayFromZero);

    private static decimal ExactChangePercent(decimal previousCost, decimal currentCost) =>
        (currentCost - previousCost) / previousCost * WholePercent;

    private sealed record AlertSubject(Guid ProductId, string Name, string BrandName, int? SizeMl, Gender Gender);
}
