using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Application.Settings;

/// <summary>Store settings as the admin panel shows them, including the template the public endpoint must not expose.</summary>
/// <param name="StoreName">Store name.</param>
/// <param name="WhatsAppNumber">Digits only, or empty when not configured.</param>
/// <param name="WhatsAppMessageTemplate">Message with the current placeholders, even when the saved one still has the English ones.</param>
/// <param name="InstagramUrl">Instagram profile link, or null when not configured.</param>
/// <param name="FacebookUrl">Facebook page link, or null when not configured.</param>
/// <param name="BusinessHours">When the store answers messages, or null when not stated.</param>
public sealed record StoreSettingsDto(
    string StoreName,
    string WhatsAppNumber,
    string WhatsAppMessageTemplate,
    string? InstagramUrl,
    string? FacebookUrl,
    string? BusinessHours)
{
    /// <summary>Copies the settings entity.</summary>
    /// <param name="settings">The settings.</param>
    public static StoreSettingsDto From(StoreSettings settings)
    {
        ArgumentNullException.ThrowIfNull(settings);

        return new StoreSettingsDto(
            settings.StoreName,
            settings.WhatsAppNumber,
            StoreSettings.WithCurrentPlaceholders(settings.WhatsAppMessageTemplate),
            settings.InstagramUrl,
            settings.FacebookUrl,
            settings.BusinessHours);
    }
}
