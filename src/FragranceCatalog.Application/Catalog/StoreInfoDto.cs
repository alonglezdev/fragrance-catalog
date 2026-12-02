namespace FragranceCatalog.Application.Catalog;

/// <summary>Public data of the store. The message template stays out on purpose.</summary>
/// <param name="StoreName">Store name.</param>
/// <param name="HasWhatsApp">Whether customers can buy through WhatsApp.</param>
public sealed record StoreInfoDto(string StoreName, bool HasWhatsApp);
