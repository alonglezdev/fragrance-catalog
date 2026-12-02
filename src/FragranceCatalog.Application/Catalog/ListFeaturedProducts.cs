using FragranceCatalog.Application.Pricing;

namespace FragranceCatalog.Application.Catalog;

/// <summary>Public list of the products the administrator promotes. A featured product that is hidden or sold out stays out.</summary>
/// <param name="store">Catalog data.</param>
/// <param name="reader">Pricing configuration.</param>
/// <param name="timeProvider">Instant the prices are calculated for.</param>
public sealed class ListFeaturedProducts(ICatalogStore store, IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>Reads the featured products with their price.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<IReadOnlyList<CatalogProductDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        var configuration = await reader.GetConfigurationAsync(cancellationToken);
        var storeSettings = await store.GetStoreSettingsAsync(cancellationToken);
        var records = await store.ListFeaturedProductsAsync(cancellationToken);
        var pricing = new CatalogPricing(configuration, storeSettings, timeProvider.GetUtcNow());

        return records.Select(record => pricing.ToDto(record, pricing.PriceOf(record))).ToList();
    }
}
