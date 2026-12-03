namespace FragranceCatalog.Application.Catalog;

/// <summary>Public data of the store. The message template stays out on purpose.</summary>
/// <param name="StoreName">Store name.</param>
/// <param name="HasWhatsApp">Whether customers can buy through WhatsApp.</param>
/// <param name="WhatsAppUrl">Link to a chat with the store without a product message, for the footer; null when there is no number.</param>
public sealed record StoreInfoDto(string StoreName, bool HasWhatsApp, string? WhatsAppUrl);
