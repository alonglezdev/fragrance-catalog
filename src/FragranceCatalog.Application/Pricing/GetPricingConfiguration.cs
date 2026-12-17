namespace FragranceCatalog.Application.Pricing;

/// <summary>Shows the administrator the current pricing configuration.</summary>
/// <param name="reader">Pricing data.</param>
/// <param name="timeProvider">Instant the impact of each exception is calculated for.</param>
public sealed class GetPricingConfiguration(IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>
    /// Reads the settings, ranges and rules, each rule with the name of its brand or product and, when it is switched on and
    /// not expired, what it does to the profit of its perfumes.
    /// </summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<PricingConfigurationDto> ExecuteAsync(CancellationToken cancellationToken)
    {
        var configuration = await reader.GetConfigurationAsync(cancellationToken);
        var products = await reader.GetProductCostsAsync(cancellationToken);
        var impacts = PricingRuleImpacts.Calculate(configuration, products, timeProvider.GetUtcNow());

        return new PricingConfigurationDto(
            PricingSettingsDto.From(configuration.Settings),
            configuration.Ranges.OrderBy(range => range.MinCost).Select(PriceRangeDto.From).ToList(),
            await PricingRuleDtos.FromAsync(reader, configuration.Rules, cancellationToken, impacts));
    }
}
