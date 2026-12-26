using System.Globalization;
using System.Text.RegularExpressions;
using FragranceCatalog.Domain.Common;

namespace FragranceCatalog.Domain.Store;

/// <summary>
/// Store identity and the WhatsApp contact customers use to buy, edited from the admin panel. There is exactly one row.
/// </summary>
public sealed partial class StoreSettings
{
    /// <summary>Identifier of the single settings row.</summary>
    public const int SingletonId = 1;

    /// <summary>Longest store name allowed.</summary>
    public const int MaxStoreNameLength = 80;

    /// <summary>Fewest digits a WhatsApp number may have, country code included.</summary>
    public const int MinWhatsAppNumberDigits = 10;

    /// <summary>Most digits a WhatsApp number may have, country code included.</summary>
    public const int MaxWhatsAppNumberDigits = 15;

    /// <summary>Longest WhatsApp message template allowed.</summary>
    public const int MaxMessageTemplateLength = 500;

    /// <summary>Store name used until the administrator sets the real one.</summary>
    public const string DefaultStoreName = "Noreli";

    /// <summary>
    /// Message customers send until the administrator changes it. It keeps the English placeholders because it is the seeded
    /// row: changing it would need a migration that overwrites the message of a store that already has one.
    /// </summary>
    public const string DefaultMessageTemplate = "Hola, me interesa el {product} ({price})";

    /// <summary>Longest Instagram or Facebook profile link allowed.</summary>
    public const int MaxSocialProfileUrlLength = 200;

    /// <summary>Longest business hours text allowed, short enough to fit one line of the footer.</summary>
    public const int MaxBusinessHoursLength = 80;

    /// <summary>Host of Instagram profile links.</summary>
    public const string InstagramHost = "instagram.com";

    /// <summary>Host of Facebook page links.</summary>
    public const string FacebookHost = "facebook.com";

    /// <summary>Placeholder replaced with the brand and product name.</summary>
    public const string ProductPlaceholder = "{perfume}";

    /// <summary>Placeholder replaced with the brand name.</summary>
    public const string BrandPlaceholder = "{marca}";

    /// <summary>Placeholder replaced with the bottle size, or nothing when unknown.</summary>
    public const string SizePlaceholder = "{tamaño}";

    /// <summary>Placeholder replaced with the formatted sale price.</summary>
    public const string PricePlaceholder = "{precio}";

    private const string WwwSubdomain = "www.";

    private static readonly char[] _phoneFormattingCharacters = [' ', '-', '(', ')', '+'];
    private static readonly HashSet<string> _supportedPlaceholders = [ProductPlaceholder, BrandPlaceholder, SizePlaceholder, PricePlaceholder];
    private static readonly Dictionary<string, string> _currentByEnglishPlaceholder = new(StringComparer.Ordinal)
    {
        ["{product}"] = ProductPlaceholder,
        ["{brand}"] = BrandPlaceholder,
        ["{size}"] = SizePlaceholder,
        ["{price}"] = PricePlaceholder,
    };

    private StoreSettings(int id, string storeName, string whatsAppNumber, string whatsAppMessageTemplate)
    {
        Id = id;
        StoreName = storeName;
        WhatsAppNumber = whatsAppNumber;
        WhatsAppMessageTemplate = whatsAppMessageTemplate;
    }

    /// <summary>Always <see cref="SingletonId"/>.</summary>
    public int Id { get; private set; }

    /// <summary>Store name shown to customers.</summary>
    public string StoreName { get; private set; }

    /// <summary>Digits only, country code included, or empty when the store has not configured WhatsApp yet.</summary>
    public string WhatsAppNumber { get; private set; }

    /// <summary>Pre-written message with placeholders that opens in WhatsApp when a customer asks for a product.</summary>
    public string WhatsAppMessageTemplate { get; private set; }

    /// <summary>Link to the store's Instagram profile shown in the footer, or null when the store has none.</summary>
    public string? InstagramUrl { get; private set; }

    /// <summary>Link to the store's Facebook page shown in the footer, or null when the store has none.</summary>
    public string? FacebookUrl { get; private set; }

    /// <summary>When the store answers messages, as free text such as "Lunes a sábado de 10 a 7", or null when not stated.</summary>
    public string? BusinessHours { get; private set; }

    /// <summary>Whether customers can be sent to WhatsApp; without a number the buy button is hidden.</summary>
    public bool HasWhatsAppNumber => WhatsAppNumber.Length > 0;

    /// <summary>Settings for a new store: provisional name, no WhatsApp number and the default message.</summary>
    public static StoreSettings CreateDefault() =>
        new(SingletonId, DefaultStoreName, string.Empty, DefaultMessageTemplate);

    /// <summary>Strips the spaces, hyphens, parentheses and plus sign people type in phone numbers, so "+52 (33) 1234-5678" becomes "523312345678".</summary>
    /// <param name="whatsAppNumber">Number as typed by the administrator.</param>
    public static string NormalizeWhatsAppNumber(string whatsAppNumber)
    {
        ArgumentNullException.ThrowIfNull(whatsAppNumber);

        return string.Concat(whatsAppNumber.Where(character => !_phoneFormattingCharacters.Contains(character)));
    }

    /// <summary>
    /// Rewrites the English placeholders older messages use ("{product}") with the current ones ("{perfume}"), so a message
    /// saved before the change keeps working and the administrator only ever sees one set.
    /// </summary>
    /// <param name="template">Message template with either set of placeholders.</param>
    public static string WithCurrentPlaceholders(string template)
    {
        ArgumentNullException.ThrowIfNull(template);

        return Placeholder().Replace(template, match => _currentByEnglishPlaceholder.GetValueOrDefault(match.Value, match.Value));
    }

    /// <summary>Placeholders in the template that the message builder does not know, such as "{name}".</summary>
    /// <param name="template">Message template to inspect.</param>
    public static IReadOnlyList<string> FindUnknownPlaceholders(string template)
    {
        ArgumentNullException.ThrowIfNull(template);

        return Placeholder().Matches(WithCurrentPlaceholders(template))
            .Select(match => match.Value)
            .Where(placeholder => !_supportedPlaceholders.Contains(placeholder))
            .Distinct(StringComparer.Ordinal)
            .ToList();
    }

    /// <summary>Replaces every store setting at once, normalizing the phone number and the placeholders and rejecting invalid values.</summary>
    /// <param name="storeName">Store name, 1 to <see cref="MaxStoreNameLength"/> characters.</param>
    /// <param name="whatsAppNumber">Number as typed, or empty to disable WhatsApp; once normalized it must have 10 to 15 digits.</param>
    /// <param name="whatsAppMessageTemplate">Message, 1 to <see cref="MaxMessageTemplateLength"/> characters, using only supported placeholders.</param>
    public void Update(string storeName, string whatsAppNumber, string whatsAppMessageTemplate)
    {
        Guard.ThrowIfInvalid(Validate(storeName, whatsAppNumber, whatsAppMessageTemplate));

        StoreName = storeName.Trim();
        WhatsAppNumber = NormalizeWhatsAppNumber(whatsAppNumber);
        WhatsAppMessageTemplate = WithCurrentPlaceholders(whatsAppMessageTemplate);
    }

    /// <summary>Replaces the social profile links and business hours the footer shows; blank values are stored as null so the footer hides them.</summary>
    /// <param name="instagramUrl">Absolute https link on instagram.com, or blank for none.</param>
    /// <param name="facebookUrl">Absolute https link on facebook.com, or blank for none.</param>
    /// <param name="businessHours">Free text up to <see cref="MaxBusinessHoursLength"/> characters, or blank for none.</param>
    public void UpdatePublicContact(string? instagramUrl, string? facebookUrl, string? businessHours)
    {
        Guard.ThrowIfInvalid(ValidatePublicContact(instagramUrl, facebookUrl, businessHours));

        InstagramUrl = TrimToNull(instagramUrl);
        FacebookUrl = TrimToNull(facebookUrl);
        BusinessHours = TrimToNull(businessHours);
    }

    /// <summary>Lists every problem of the proposed social links and business hours; an empty list means <see cref="UpdatePublicContact"/> will accept them.</summary>
    /// <param name="instagramUrl">Instagram link, or blank for none.</param>
    /// <param name="facebookUrl">Facebook link, or blank for none.</param>
    /// <param name="businessHours">Business hours text, or blank for none.</param>
    public static IReadOnlyList<StoreSettingsError> ValidatePublicContact(string? instagramUrl, string? facebookUrl, string? businessHours) =>
    [
        .. ValidateSocialProfileUrl(instagramUrl, InstagramHost, StoreSettingsErrorCode.InvalidInstagramUrl),
        .. ValidateSocialProfileUrl(facebookUrl, FacebookHost, StoreSettingsErrorCode.InvalidFacebookUrl),
        .. ValidateBusinessHours(businessHours),
    ];

    /// <summary>Lists every problem of the proposed settings; an empty list means <see cref="Update"/> will accept them.</summary>
    /// <param name="storeName">Store name.</param>
    /// <param name="whatsAppNumber">Number as typed; it is normalized before it is checked, and empty is allowed.</param>
    /// <param name="whatsAppMessageTemplate">Message with placeholders.</param>
    public static IReadOnlyList<StoreSettingsError> Validate(string storeName, string whatsAppNumber, string whatsAppMessageTemplate) =>
    [
        .. ValidateStoreName(storeName),
        .. ValidateWhatsAppNumber(whatsAppNumber),
        .. ValidateMessageTemplate(whatsAppMessageTemplate),
    ];

    private static IEnumerable<StoreSettingsError> ValidateStoreName(string storeName)
    {
        if (string.IsNullOrWhiteSpace(storeName))
        {
            return [new StoreSettingsError(StoreSettingsErrorCode.StoreNameRequired, storeName ?? string.Empty)];
        }

        return storeName.Trim().Length > MaxStoreNameLength
            ? [new StoreSettingsError(StoreSettingsErrorCode.StoreNameTooLong, storeName)]
            : [];
    }

    private static IEnumerable<StoreSettingsError> ValidateWhatsAppNumber(string whatsAppNumber)
    {
        var normalized = NormalizeWhatsAppNumber(whatsAppNumber ?? string.Empty);
        if (normalized.Length == 0)
        {
            return [];
        }

        var hasValidDigits = normalized.All(char.IsAsciiDigit)
            && normalized.Length is >= MinWhatsAppNumberDigits and <= MaxWhatsAppNumberDigits;
        return hasValidDigits ? [] : [new StoreSettingsError(StoreSettingsErrorCode.InvalidWhatsAppNumber, whatsAppNumber!)];
    }

    private static IEnumerable<StoreSettingsError> ValidateMessageTemplate(string whatsAppMessageTemplate)
    {
        if (string.IsNullOrWhiteSpace(whatsAppMessageTemplate))
        {
            return [new StoreSettingsError(StoreSettingsErrorCode.MessageTemplateRequired, whatsAppMessageTemplate ?? string.Empty)];
        }

        var errors = FindUnknownPlaceholders(whatsAppMessageTemplate)
            .Select(placeholder => new StoreSettingsError(StoreSettingsErrorCode.UnknownPlaceholder, placeholder))
            .ToList();
        var savedLength = WithCurrentPlaceholders(whatsAppMessageTemplate).Length;
        if (savedLength > MaxMessageTemplateLength)
        {
            errors.Add(new StoreSettingsError(StoreSettingsErrorCode.MessageTemplateTooLong, savedLength.ToString(CultureInfo.InvariantCulture)));
        }

        return errors;
    }

    private static IEnumerable<StoreSettingsError> ValidateSocialProfileUrl(string? url, string expectedHost, StoreSettingsErrorCode errorCode)
    {
        var trimmed = TrimToNull(url);
        if (trimmed is null)
        {
            return [];
        }

        return IsHttpsLinkOnHost(trimmed, expectedHost) ? [] : [new StoreSettingsError(errorCode, url!)];
    }

    private static bool IsHttpsLinkOnHost(string url, string expectedHost)
    {
        if (url.Length > MaxSocialProfileUrlLength || !Uri.TryCreate(url, UriKind.Absolute, out var uri))
        {
            return false;
        }

        var isExpectedHost = uri.Host.Equals(expectedHost, StringComparison.OrdinalIgnoreCase)
            || uri.Host.Equals(WwwSubdomain + expectedHost, StringComparison.OrdinalIgnoreCase);
        return uri.Scheme == Uri.UriSchemeHttps && isExpectedHost && uri.UserInfo.Length == 0;
    }

    private static IEnumerable<StoreSettingsError> ValidateBusinessHours(string? businessHours)
    {
        var trimmed = TrimToNull(businessHours);
        return trimmed is not null && trimmed.Length > MaxBusinessHoursLength
            ? [new StoreSettingsError(StoreSettingsErrorCode.BusinessHoursTooLong, trimmed.Length.ToString(CultureInfo.InvariantCulture))]
            : [];
    }

    private static string? TrimToNull(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    [GeneratedRegex(@"\{[^{}]*\}")]
    private static partial Regex Placeholder();
}
