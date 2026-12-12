using System.Globalization;
using System.Text.RegularExpressions;

namespace FragranceCatalog.Domain.Products;

/// <summary>
/// Reads gift sets out of supplier names, which describe them in three ways: "212 Heroes Estuche 3 Piezas Dama EDP 80ml
/// + Locion Corporal 100ml + Miniatura 10ml", a perfume with a travel size ("Stallion Blue + Travel 20ml EDP 100ml
/// Caballero") and a trio of perfumes of one size ("Trio Hawas Private (Dulce, Luceo y Terra 100ml c/u)"). The gender
/// words and the "by brand" of the name are removed from the pieces, because both are shown on their own, and a size
/// written against its word ("Miniatura7.5ml") gets its space back. Typos of the supplier stay as written. Calculated on
/// every read, never stored.
/// </summary>
public static partial class ProductGiftSet
{
    private const int TravelSetPieceCount = 2;

    /// <summary>Tells whether <paramref name="name"/> describes a gift set and, if so, its title, piece count and pieces.</summary>
    /// <param name="name">Full product name from the supplier.</param>
    /// <param name="brandName">Name of the product's brand, removed from the pieces when "by" precedes it.</param>
    /// <returns>The set, or <see cref="GiftSet.None"/> when the name describes a single item.</returns>
    public static GiftSet Of(string name, string brandName)
    {
        ArgumentNullException.ThrowIfNull(name);
        ArgumentNullException.ThrowIfNull(brandName);

        var set = FromPieceCount(name) ?? FromTravelSize(name) ?? FromEachSize(name);
        if (set is null)
        {
            return GiftSet.None(name);
        }

        return set with { Pieces = set.Pieces.Select(piece => WithoutBrandSuffix(piece, brandName.Trim())).ToList() };
    }

    private static string WithoutBrandSuffix(string piece, string brandName)
    {
        var brandSuffix = $"by {brandName}";
        var suffixIndex = brandName.Length == 0 ? -1 : piece.IndexOf(brandSuffix, StringComparison.OrdinalIgnoreCase);
        return suffixIndex < 0 ? piece : Tidy(piece.Remove(suffixIndex, brandSuffix.Length));
    }

    private static GiftSet? FromPieceCount(string name)
    {
        var match = SetWithPieceCount().Match(name);
        if (!match.Success)
        {
            return null;
        }

        var pieceCount = int.Parse(match.Groups["count"].Value, NumberStyles.None, CultureInfo.InvariantCulture);
        var pieces = match.Groups["pieces"].Value.Split('+').Select(CleanPiece).Where(piece => piece.Length > 0).ToList();
        return new GiftSet(true, Tidy(match.Groups["title"].Value), pieceCount, pieces);
    }

    private static GiftSet? FromTravelSize(string name)
    {
        var match = SetWithTravelSize().Match(name);
        if (!match.Success)
        {
            return null;
        }

        var mainBottle = CleanPiece(match.Groups["rest"].Value);
        var mainSize = Size().Match(match.Groups["title"].Value);
        var mainPiece = mainBottle.Length > 0 ? mainBottle : mainSize.Value;
        var title = $"{Tidy(Size().Replace(match.Groups["title"].Value, string.Empty))} + Travel";
        var pieces = new[] { mainPiece, CleanPiece(match.Groups["travel"].Value) }.Where(piece => piece.Length > 0).ToList();

        return new GiftSet(true, title, TravelSetPieceCount, pieces);
    }

    private static GiftSet? FromEachSize(string name)
    {
        var match = SetWithEachSize().Match(name);
        if (!match.Success)
        {
            return null;
        }

        var size = match.Groups["size"].Value;
        var pieces = EachSizeSeparator()
            .Split(match.Groups["pieces"].Value)
            .Select(CleanPiece)
            .Where(piece => piece.Length > 0)
            .Select(piece => $"{piece} {size}")
            .ToList();

        return new GiftSet(true, Tidy(match.Groups["title"].Value), pieces.Count, pieces);
    }

    private static string CleanPiece(string piece) =>
        Tidy(SizeAgainstWord().Replace(GenderWords().Replace(piece, string.Empty), " "));

    private static string Tidy(string text) => RepeatedSpaces().Replace(text, " ").Trim();

    [GeneratedRegex(
        @"^(?<title>.*?\bestuche\s+(?<count>\d+)\s+piezas)\b(?<pieces>.*)$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex SetWithPieceCount();

    [GeneratedRegex(
        @"^(?<title>.+?)\s*\+\s*(?<travel>travel(?:\s+" + ProductNamePatterns.Milliliters + @")?)(?<rest>.*)$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex SetWithTravelSize();

    [GeneratedRegex(
        @"^(?<title>[^()]+?)\s*\((?<pieces>[^()]+?)\s+(?<size>\d+\s?ml)\s+c/u\)\s*$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex SetWithEachSize();

    [GeneratedRegex(@",|\s+y\s+", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex EachSizeSeparator();

    [GeneratedRegex(ProductNamePatterns.Milliliters, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex Size();

    [GeneratedRegex(
        ProductNamePatterns.WomenWord + "|" + ProductNamePatterns.MenWord + "|" + ProductNamePatterns.UnisexWord,
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex GenderWords();

    [GeneratedRegex(@"(?<=\p{L})(?=\d+(?:\.\d+)?\s?ml\b)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex SizeAgainstWord();

    [GeneratedRegex(@"\s{2,}")]
    private static partial Regex RepeatedSpaces();
}
