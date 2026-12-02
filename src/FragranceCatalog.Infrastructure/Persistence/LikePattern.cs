namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>Builds LIKE patterns from what a person typed, so "%" and "_" are searched as text. Npgsql only honors an escape character when it is passed explicitly.</summary>
internal static class LikePattern
{
    public const string Escape = "\\";

    public static string? ContainsOrNull(string? text) =>
        string.IsNullOrWhiteSpace(text) ? null : $"%{EscapeWildcards(text.Trim())}%";

    private static string EscapeWildcards(string text) =>
        text.Replace(Escape, $"{Escape}{Escape}", StringComparison.Ordinal)
            .Replace("%", $"{Escape}%", StringComparison.Ordinal)
            .Replace("_", $"{Escape}_", StringComparison.Ordinal);
}
