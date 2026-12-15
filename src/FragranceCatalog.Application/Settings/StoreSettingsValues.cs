namespace FragranceCatalog.Application.Settings;

/// <summary>Store settings proposed by the administrator.</summary>
/// <param name="StoreName">Store name.</param>
/// <param name="WhatsAppNumber">Number as typed, or empty to hide the buy button.</param>
/// <param name="WhatsAppMessageTemplate">Message with placeholders.</param>
/// <param name="InstagramUrl">Instagram profile link, or empty or null to hide it from the footer.</param>
/// <param name="FacebookUrl">Facebook page link, or empty or null to hide it from the footer.</param>
/// <param name="BusinessHours">When the store answers messages, or empty or null to hide it from the footer.</param>
public sealed record StoreSettingsValues(
    string StoreName,
    string WhatsAppNumber,
    string WhatsAppMessageTemplate,
    string? InstagramUrl = null,
    string? FacebookUrl = null,
    string? BusinessHours = null);
