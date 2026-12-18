using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

/// <summary>Read-only pricing data, shared by every feature that shows calculated prices. What it returns is never saved back.</summary>
public interface IPricingReader
{
    /// <summary>Reads the current settings, ranges and rules.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<PricingConfiguration> GetConfigurationAsync(CancellationToken cancellationToken);

    /// <summary>Reads the current cost of every product that is not discontinued.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyList<ProductCost>> GetProductCostsAsync(CancellationToken cancellationToken);

    /// <summary>
    /// Reads the name of the brand or product each rule targets, keyed by target id, so the panel can list rules without looking names up.
    /// A product is named as the panel lists it elsewhere: its display name and its bottle size ("212 Heroes EDP 80 ml").
    /// Brands and products are never deleted, so every target has a name.
    /// </summary>
    /// <param name="rules">Rules whose targets are named.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    Task<IReadOnlyDictionary<Guid, string>> GetRuleTargetNamesAsync(IReadOnlyCollection<PricingRule> rules, CancellationToken cancellationToken);
}
