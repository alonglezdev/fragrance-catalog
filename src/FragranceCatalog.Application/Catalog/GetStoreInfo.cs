namespace FragranceCatalog.Application.Catalog;

/// <summary>Public data of the store: its name and its WhatsApp chat link, without exposing the message template.</summary>
/// <param name="store">Catalog data.</param>
public sealed class GetStoreInfo(ICatalogStore store)
{
    /// <summary>Reads the store name and whether customers can reach it through WhatsApp; the message template stays private.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<StoreInfoDto> ExecuteAsync(CancellationToken cancellationToken)
    {
        var settings = await store.GetStoreSettingsAsync(cancellationToken);
        return new StoreInfoDto(
            settings.StoreName,
            settings.HasWhatsAppNumber,
            WhatsAppLinkBuilder.BuildStoreChat(settings),
            settings.HasWhatsAppNumber ? settings.WhatsAppNumber : null,
            settings.InstagramUrl,
            settings.FacebookUrl,
            settings.BusinessHours);
    }
}
