namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>Builds LIKE patterns from what a person typed, so "%" and "_" are searched as text. Npgsql only honors an escape character when it is passed explicitly.</summary>
internal static class LikePattern
{
    public const string Escape = "\\";

    private static readonly char[] WordSeparators = [' ', '\t', '\r', '\n'];

    public static IReadOnlyList<string> ContainingEachWord(string? text) =>
        string.IsNullOrWhiteSpace(text)
            ? []
            : text.Split(WordSeparators, StringSplitOptions.RemoveEmptyEntries)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .Select(word => $"%{EscapeWildcards(word)}%")
                .ToList();

    private static string EscapeWildcards(string text) =>
        text.Replace(Escape, $"{Escape}{Escape}", StringComparison.Ordinal)
            .Replace("%", $"{Escape}%", StringComparison.Ordinal)
            .Replace("_", $"{Escape}_", StringComparison.Ordinal);
}
