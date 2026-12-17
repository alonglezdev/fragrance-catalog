namespace FragranceCatalog.Application.Pricing;

/// <summary>
/// What an exception does to the profit of the perfumes it prices, calculated as if it applied now, or when it starts if it
/// is scheduled, so the panel can warn before the store sells below cost or below the minimum profit.
/// </summary>
/// <param name="IsScheduled">Whether the exception has not started yet, so the figures say what will happen when it starts.</param>
/// <param name="ProductCount">Perfumes whose price the exception sets; a newer exception of the same perfume takes them away.</param>
/// <param name="LossCount">Of those, perfumes sold below their cost.</param>
/// <param name="TotalLoss">Money lost across those perfumes, as a positive amount; zero when none is sold at a loss.</param>
/// <param name="LowProfitCount">Perfumes that earn something but less than the minimum profit; those at a loss are not counted again.</param>
public sealed record PricingRuleImpactDto(bool IsScheduled, int ProductCount, int LossCount, decimal TotalLoss, int LowProfitCount);
