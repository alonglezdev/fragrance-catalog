using System.Globalization;
using System.Text.RegularExpressions;
using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Application.Catalog;

/// <summary>
/// Builds the link that opens WhatsApp with the store's pre-written message, so the frontend does not repeat this logic.
/// Placeholders are replaced in a single pass, so a product name can never inject another placeholder.
/// </summary>
public static partial class WhatsAppLinkBuilder
{
    private const string WhatsAppBaseUrl = "https://wa.me";
    private const string WholeAmountFormat = "C0";
    private const string AmountWithCentsFormat = "C2";

    private static readonly CultureInfo _priceCulture = CultureInfo.GetCultureInfo("es-MX");

    /// <summary>Returns the link for a product, or null when the store has no WhatsApp number and the buy button must stay hidden.</summary>
    /// <param name="settings">Store number and message template.</param>
    /// <param name="product">Product the customer asks about.</param>
    /// <param name="price">Sale price of the product.</param>
    public static string? Build(StoreSettings settings, WhatsAppProduct product, decimal price)
    {
        ArgumentNullException.ThrowIfNull(settings);
        ArgumentNullException.ThrowIfNull(product);

        if (!settings.HasWhatsAppNumber)
        {
            return null;
        }

        var message = FillPlaceholders(settings.WhatsAppMessageTemplate, product, price);
        return $"{WhatsAppBaseUrl}/{settings.WhatsAppNumber}?text={Uri.EscapeDataString(message)}";
    }

    private static string FillPlaceholders(string template, WhatsAppProduct product, decimal price)
    {
        var values = new Dictionary<string, string>(StringComparer.Ordinal)
        {
            [StoreSettings.ProductPlaceholder] = FullName(product),
            [StoreSettings.BrandPlaceholder] = product.BrandName,
            [StoreSettings.SizePlaceholder] = product.SizeMl is { } sizeMl ? $"{sizeMl}ml" : string.Empty,
            [StoreSettings.PricePlaceholder] = FormatPrice(price),
        };

        return Placeholder().Replace(template, match => values.GetValueOrDefault(match.Value, match.Value));
    }

    private static string FullName(WhatsAppProduct product) =>
        StartsWithBrand(product) ? product.Name : $"{product.BrandName} {product.Name}";

    private static bool StartsWithBrand(WhatsAppProduct product) =>
        product.Name.StartsWith($"{product.BrandName} ", StringComparison.OrdinalIgnoreCase);

    private static string FormatPrice(decimal price) =>
        price.ToString(decimal.IsInteger(price) ? WholeAmountFormat : AmountWithCentsFormat, _priceCulture);

    [GeneratedRegex(@"\{[^{}]*\}")]
    private static partial Regex Placeholder();
}
