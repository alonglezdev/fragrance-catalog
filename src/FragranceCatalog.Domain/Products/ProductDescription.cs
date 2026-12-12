using System.Text.RegularExpressions;

namespace FragranceCatalog.Domain.Products;

/// <summary>
/// Description as the page shows it, one paragraph per line. The supplier joins list items with "•" inside one line, so
/// each item gets its own line. In a gift set, what the set contains is already shown as its list of pieces, so the
/// description loses the "Presentación:", "Contenido:" and "Incluye:" lines, the lines that only name a piece ("Gel de
/// Ducha 75ml", or "Loción..." when the supplier cut it) and the sentences that tell what the set includes ("Este
/// estuche de 3 piezas incluye..."). Everything else stays as the supplier wrote it, including a description the supplier
/// cut short. Calculated on every read, never stored.
/// </summary>
public static partial class ProductDescription
{
    private const string LineSeparator = "\n";
    private const string SentenceSeparator = " ";
    private static readonly char[] LineBreaks = ['\n', '\r', '•'];
    private static readonly char[] InvisibleEdges = [' ', '\t', '\u200b', '\u00a0'];

    /// <summary>Cleans <paramref name="description"/> for the page of the product.</summary>
    /// <param name="description">Description without the fragrance notes, as <see cref="ProductFragranceNotes.Of"/> leaves it.</param>
    /// <param name="giftSet">The set the product is, or <see cref="GiftSet.None"/> for a single item.</param>
    /// <returns>The paragraphs, separated by line breaks; empty when nothing is left.</returns>
    public static string Of(string description, GiftSet giftSet)
    {
        ArgumentNullException.ThrowIfNull(description);
        ArgumentNullException.ThrowIfNull(giftSet);

        var paragraphs = description.Split(LineBreaks).Select(line => line.Trim(InvisibleEdges)).Where(line => line.Length > 0);
        if (giftSet.IsGiftSet)
        {
            paragraphs = paragraphs
                .Where(paragraph => !ContentsField().IsMatch(paragraph) && !PieceLine().IsMatch(paragraph))
                .Select(WithoutIncludedPiecesSentences)
                .Where(paragraph => paragraph.Length > 0);
        }

        return string.Join(LineSeparator, paragraphs);
    }

    private static string WithoutIncludedPiecesSentences(string paragraph)
    {
        var sentences = SentenceBreak().Split(paragraph).Where(sentence => !IncludedPiecesSentence().IsMatch(sentence));
        return string.Join(SentenceSeparator, sentences).Trim();
    }

    [GeneratedRegex(
        @"^(?:presentaci[oó]n|contenido(?:\s+del?\s+\w+)?|incluye)\s*:",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex ContentsField();

    [GeneratedRegex(
        @"^[^.!?:…]{1,80}?(?:\d+(?:[.,]\d+)?\s?ml\.?|\.{3}|…)$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex PieceLine();

    [GeneratedRegex(
        @"^(?:incluye|contiene)\b|\b(?:estuche|set|kit|presentaci[oó]n|paquete)\b[^.]*?\b(?:incluye|contiene|trae)\b",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex IncludedPiecesSentence();

    [GeneratedRegex(@"(?<=[.!?])\s+")]
    private static partial Regex SentenceBreak();
}
