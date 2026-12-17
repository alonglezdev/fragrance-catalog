using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

/// <summary>
/// Calculates with <see cref="PriceCalculator"/> what each exception does to the perfumes it prices. Only exceptions that are
/// switched on and in effect or scheduled have an impact; paused and expired ones change no price.
/// </summary>
internal static class PricingRuleImpacts
{
    public static IReadOnlyDictionary<Guid, PricingRuleImpactDto> Calculate(PricingConfiguration configuration, IReadOnlyList<ProductCost> products, DateTimeOffset now) =>
        configuration.Rules
            .Where(rule => HasImpact(rule, now))
            .ToDictionary(rule => rule.Id, rule => CalculateFor(rule, configuration, products, now));

    private static bool HasImpact(PricingRule rule, DateTimeOffset now) =>
        rule.IsActive && (rule.EndsAt is null || now < rule.EndsAt);

    private static PricingRuleImpactDto CalculateFor(PricingRule rule, PricingConfiguration configuration, IReadOnlyList<ProductCost> products, DateTimeOffset now)
    {
        var isScheduled = rule.StartsAt > now;
        var pricedAt = isScheduled ? rule.StartsAt!.Value : now;
        var profits = products
            .Where(product => rule.TargetsProduct(product.ProductId) || rule.TargetsBrand(product.BrandId))
            .Select(product => PriceCalculator.Calculate(product.Cost, product.BrandId, product.ProductId, configuration, pricedAt))
            .Where(quote => quote.AppliedRule.Id == rule.Id)
            .ToList();
        var losses = profits.Where(quote => quote.Profit < 0).ToList();

        return new PricingRuleImpactDto(
            isScheduled,
            profits.Count,
            losses.Count,
            -losses.Sum(quote => quote.Profit),
            profits.Count(quote => quote.IsLowProfit && quote.Profit >= 0));
    }
}
