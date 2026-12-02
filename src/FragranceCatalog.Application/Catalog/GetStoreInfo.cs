namespace FragranceCatalog.Application.Catalog;

/// <summary>Public data of the store: its name and whether WhatsApp is set up, without exposing the message template.</summary>
/// <param name="store">Catalog data.</param>
public sealed class GetStoreInfo(ICatalogStore store)
{
    /// <summary>Reads the store name and whether customers can buy through WhatsApp; the message template stays private.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<StoreInfoDto> ExecuteAsync(CancellationToken cancellationToken)
    {
        var settings = await store.GetStoreSettingsAsync(cancellationToken);
        return new StoreInfoDto(settings.StoreName, settings.HasWhatsAppNumber);
    }
}
