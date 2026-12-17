namespace FragranceCatalog.Application.Pricing;

/// <summary>What a pricing change would do, before saving it.</summary>
/// <param name="ProductCount">Products considered: all those not discontinued.</param>
/// <param name="ChangedCount">Products whose price would change.</param>
/// <param name="Changes">Those products with their current and proposed prices.</param>
/// <param name="LossCount">Changed products that would sell below their cost, which the panel asks to confirm before saving.</param>
/// <param name="TotalLoss">Money those products would lose, as a positive amount; zero when none would.</param>
public sealed record PricingPreviewDto(int ProductCount, int ChangedCount, IReadOnlyList<PricingPreviewItemDto> Changes, int LossCount, decimal TotalLoss);
