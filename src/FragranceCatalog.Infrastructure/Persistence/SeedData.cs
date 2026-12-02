namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>
/// Fixed identifiers and values of the rows created by the initial migration, so other components can find them
/// without searching by name and migrations stay stable.
/// </summary>
public static class SeedData
{
    /// <summary>Cost where the initial range table switches from the low markup to the high one.</summary>
    public const decimal InitialRangeBoundaryCost = 1000m;

    /// <summary>Amount added to costs below <see cref="InitialRangeBoundaryCost"/> until the administrator changes it.</summary>
    public const decimal InitialLowCostMarkup = 200m;

    /// <summary>Amount added to costs from <see cref="InitialRangeBoundaryCost"/> up until the administrator changes it.</summary>
    public const decimal InitialHighCostMarkup = 300m;

    /// <summary>Magna Perfumes, the only supplier at launch.</summary>
    public static readonly Guid MagnaSupplierId = new("0193a6f0-0000-7000-8000-000000000001");

    /// <summary>Initial range [0, 1000) +$200.</summary>
    public static readonly Guid FirstInitialPriceRangeId = new("0193a6f0-0000-7000-8000-000000000101");

    /// <summary>Initial range [1000, ∞) +$300.</summary>
    public static readonly Guid SecondInitialPriceRangeId = new("0193a6f0-0000-7000-8000-000000000102");
}
