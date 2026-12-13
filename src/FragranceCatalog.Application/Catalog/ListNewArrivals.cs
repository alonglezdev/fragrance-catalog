using FragranceCatalog.Application.Pricing;

namespace FragranceCatalog.Application.Catalog;

/// <summary>
/// Public list of the perfumes the store added recently, for the home page. The first successful sync imported the whole
/// supplier catalog, so only products created after it finished count, and only within the last days.
/// </summary>
/// <param name="store">Catalog data.</param>
/// <param name="reader">Pricing configuration.</param>
/// <param name="timeProvider">Instant the period ends and the prices are calculated for.</param>
public sealed class ListNewArrivals(ICatalogStore store, IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>Most perfumes the list returns.</summary>
    public const int MaxProductCount = 12;

    /// <summary>Days a perfume stays new after the store adds it.</summary>
    public const int NewArrivalDays = 30;

    /// <summary>Reads the newest visible perfumes with their price, the newest first; empty when no sync has added any yet.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<IReadOnlyList<CatalogProductDto>> ExecuteAsync(CancellationToken cancellationToken)
    {
        var initialImportFinishedAt = await store.FindFirstSuccessfulSyncFinishedAtAsync(cancellationToken);
        if (initialImportFinishedAt is null)
        {
            return [];
        }

        var now = timeProvider.GetUtcNow();
        var periodStart = now.AddDays(-NewArrivalDays);
        var createdAfter = initialImportFinishedAt.Value > periodStart ? initialImportFinishedAt.Value : periodStart;
        var records = await store.ListNewestVisibleProductsAsync(createdAfter, MaxProductCount, cancellationToken);
        if (records.Count == 0)
        {
            return [];
        }

        var pricing = new CatalogPricing(await reader.GetConfigurationAsync(cancellationToken), await store.GetStoreSettingsAsync(cancellationToken), now);
        return records.Select(record => pricing.ToDto(record, pricing.QuoteOf(record))).ToList();
    }
}
