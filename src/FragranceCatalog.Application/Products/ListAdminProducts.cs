using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Products;

/// <summary>Lists products for the administrator with their cost, calculated price and profit.</summary>
/// <param name="store">Product data.</param>
/// <param name="reader">Pricing configuration.</param>
/// <param name="timeProvider">Instant the prices are calculated for.</param>
public sealed class ListAdminProducts(IAdminProductStore store, IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>Applies the filters; low profit is filtered after pricing because the price is never stored.</summary>
    /// <param name="filter">The filters.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<IReadOnlyList<AdminProductDto>> ExecuteAsync(AdminProductFilter filter, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(filter);

        var configuration = await reader.GetConfigurationAsync(cancellationToken);
        var records = await store.ListAsync(filter, cancellationToken);
        var now = timeProvider.GetUtcNow();
        var productExceptionIds = ProductExceptionIds(configuration.Rules, now);

        return records
            .Select(record => ToDto(
                record,
                PriceCalculator.Calculate(record.Cost, record.BrandId, record.Id, configuration, now),
                productExceptionIds.GetValueOrDefault(record.Id)))
            .Where(product => !filter.IsLowProfitOnly || product.IsLowProfit)
            .ToList();
    }

    private static Dictionary<Guid, Guid?> ProductExceptionIds(IEnumerable<PricingRule> rules, DateTimeOffset now) => rules
        .Where(rule => rule is { Scope: PricingRuleScope.Product, ProductId: not null })
        .Where(rule => rule.EndsAt is null || now < rule.EndsAt)
        .GroupBy(rule => rule.ProductId!.Value)
        .ToDictionary(
            productRules => productRules.Key,
            productRules => (Guid?)productRules.OrderByDescending(rule => rule.IsActive).ThenByDescending(rule => rule.CreatedAt).First().Id);

    private static AdminProductDto ToDto(AdminProductRecord record, PriceQuote quote, Guid? productExceptionId) => new(
        record.Id,
        record.Name,
        ProductDisplayName.Of(record.Name, record.BrandName, record.SizeMl, record.Gender),
        record.BrandId,
        record.BrandName,
        record.Gender,
        record.SizeMl,
        ProductGiftSet.Of(record.Name, record.BrandName).PieceCount,
        record.Cost,
        quote.SalePrice,
        quote.CompareAtPrice,
        quote.Profit,
        quote.IsLowProfit,
        quote.AppliedRule.Type,
        quote.AppliedRule.Id,
        productExceptionId,
        record.IsAvailable,
        record.IsHidden,
        record.IsFeatured,
        record.IsDiscontinued,
        record.MainImageUrl);
}
