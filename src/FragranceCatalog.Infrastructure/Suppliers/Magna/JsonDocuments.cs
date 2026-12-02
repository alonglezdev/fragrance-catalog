using System.Text.Json;
using FragranceCatalog.Application.Sync;

namespace FragranceCatalog.Infrastructure.Suppliers.Magna;

internal static class JsonDocuments
{
    private const char ObjectStart = '{';
    private const char ArrayStart = '[';

    public static JsonDocument? TryParse(string text)
    {
        var trimmed = text.Trim();
        return StartsLikeJson(trimmed) ? ParseOrNull(trimmed) : null;
    }

    public static string GetRequiredString(JsonElement element, string propertyName) =>
        GetOptionalString(element, propertyName)
        ?? throw new SupplierCatalogException($"Required property '{propertyName}' is missing.");

    public static string? GetOptionalString(JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out var property) && property.ValueKind == JsonValueKind.String
            ? property.GetString()
            : null;

    private static bool StartsLikeJson(string text) => text.Length > 0 && (text[0] == ObjectStart || text[0] == ArrayStart);

    private static JsonDocument? ParseOrNull(string json)
    {
        try
        {
            return JsonDocument.Parse(json);
        }
        catch (JsonException)
        {
            return null;
        }
    }
}
