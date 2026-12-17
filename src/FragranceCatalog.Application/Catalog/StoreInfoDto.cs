namespace FragranceCatalog.Application.Catalog;

/// <summary>Public data of the store. The message template stays out on purpose.</summary>
/// <param name="StoreName">Store name.</param>
/// <param name="HasWhatsApp">Whether customers can buy through WhatsApp.</param>
/// <param name="WhatsAppUrl">Link to a chat with the store without a product message, for the footer; null when there is no number.</param>
/// <param name="WhatsAppNumber">Digits of the WhatsApp number with country code, already public inside <paramref name="WhatsAppUrl"/>, so the footer can show it; null when there is no number.</param>
/// <param name="InstagramUrl">Instagram profile link for the footer; null when not configured.</param>
/// <param name="FacebookUrl">Facebook page link for the footer; null when not configured.</param>
/// <param name="BusinessHours">When the store answers messages; null when not stated.</param>
public sealed record StoreInfoDto(
    string StoreName,
    bool HasWhatsApp,
    string? WhatsAppUrl,
    string? WhatsAppNumber,
    string? InstagramUrl,
    string? FacebookUrl,
    string? BusinessHours);
