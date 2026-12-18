using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Alerts;

/// <summary>Lists the alerts of today with the price that follows from each cost and who reviewed them.</summary>
public sealed class GetPricingAlerts(PricingAlertFinder finder)
{
    /// <summary>Finds the alerts and shapes them for the panel.</summary>
    /// <param name="cancellationToken">Cancels the queries.</param>
    public async Task<PricingAlertsDto> ExecuteAsync(CancellationToken cancellationToken)
    {
        var alerts = await finder.FindAsync(cancellationToken);
        return new PricingAlertsDto(
            alerts.LowProfit.Select(ToLowProfitDto).ToList(),
            alerts.CostChanges.Select(ToCostChangeDto).ToList(),
            alerts.PendingCount);
    }

    private static LowProfitAlertDto ToLowProfitDto(PricingAlert alert) => new(
        alert.ProductId,
        alert.Name,
        alert.DisplayName,
        alert.BrandName,
        alert.SizeMl,
        alert.Cost,
        alert.Quote.SalePrice,
        alert.Quote.Profit,
        alert.Quote.IsLowProfit,
        alert.Quote.AppliedRule.Type,
        ExceptionIdOf(alert),
        ReviewOf(alert));

    private static CostChangeAlertDto ToCostChangeDto(PricingAlert alert) => new(
        alert.ProductId,
        alert.Name,
        alert.DisplayName,
        alert.BrandName,
        alert.SizeMl,
        alert.PreviousCost ?? alert.Cost,
        alert.Cost,
        alert.ChangePercent ?? 0,
        alert.Quote.SalePrice,
        alert.Quote.Profit,
        alert.Quote.IsLowProfit,
        alert.Quote.AppliedRule.Type,
        ExceptionIdOf(alert),
        ReviewOf(alert));

    private static Guid? ExceptionIdOf(PricingAlert alert) =>
        alert.Quote.AppliedRule.Type is AppliedRuleType.ProductRule or AppliedRuleType.BrandRule ? alert.Quote.AppliedRule.Id : null;

    private static AlertReviewDto? ReviewOf(PricingAlert alert) =>
        alert.Review is { } review ? new AlertReviewDto(review.ReviewedBy, review.ReviewedAt) : null;
}
