using System.Globalization;
using System.Text.RegularExpressions;

namespace FragranceCatalog.Domain.Products;

/// <summary>
/// Short name shown to customers and in the admin lists. The supplier repeats the size and the gender inside the
/// name, and both are already shown on their own, so they are removed. Everything else stays (EDP, EDT, Extrait,
/// Estuche...). The full name is still used where the exact product must be identified, such as the WhatsApp
/// message and the page title.
/// </summary>
public static partial class ProductDisplayName
{
    private const string SetSeparator = "+";

    /// <summary>
    /// Builds the display name. The size is removed only when the name states a single size equal to
    /// <paramref name="sizeMl"/> and is not a set joined with "+", because in a set each size describes a different
    /// piece. Only the words of the product's own <paramref name="gender"/> are removed. Calculated on every read,
    /// never stored.
    /// </summary>
    /// <param name="name">Full product name from the supplier.</param>
    /// <param name="sizeMl">Bottle size read from the name, or null when unknown.</param>
    /// <param name="gender">Audience of the fragrance.</param>
    /// <returns>The cleaned name, or <paramref name="name"/> when nothing would be left.</returns>
    public static string Of(string name, int? sizeMl, Gender gender)
    {
        ArgumentNullException.ThrowIfNull(name);

        var withoutSize = RemoveSize(name, sizeMl);
        var withoutGender = GenderWordOf(gender)?.Replace(withoutSize, string.Empty) ?? withoutSize;
        var displayName = Tidy(withoutGender);

        return displayName.Length == 0 ? name : displayName;
    }

    private static string RemoveSize(string name, int? sizeMl)
    {
        var sizes = SizeWithEachUnit().Matches(name);
        if (sizeMl is null || sizes.Count != 1 || name.Contains(SetSeparator, StringComparison.Ordinal))
        {
            return name;
        }

        var size = sizes[0];
        var isSameSize = int.TryParse(size.Groups["size"].Value, NumberStyles.None, CultureInfo.InvariantCulture, out var statedSizeMl)
            && statedSizeMl == sizeMl;

        return isSameSize ? name.Remove(size.Index, size.Length) : name;
    }

    private static Regex? GenderWordOf(Gender gender) => gender switch
    {
        Gender.Women => WomenWord(),
        Gender.Men => MenWord(),
        Gender.Unisex => UnisexWord(),
        _ => null,
    };

    private static string Tidy(string text)
    {
        var singleSpaced = RepeatedSpaces().Replace(text, " ");
        var withoutSpaceInsideParentheses = SpaceInsideParentheses().Replace(singleSpaced, "$1");
        var withoutEmptyParentheses = EmptyParentheses().Replace(withoutSpaceInsideParentheses, string.Empty);
        var withoutDanglingSeparators = DanglingSeparators().Replace(withoutEmptyParentheses, string.Empty);

        return RepeatedSpaces().Replace(withoutDanglingSeparators, " ").Trim();
    }

    [GeneratedRegex(ProductNamePatterns.Milliliters + @"(\s?c/u\b)?", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex SizeWithEachUnit();

    [GeneratedRegex(ProductNamePatterns.WomenWord, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex WomenWord();

    [GeneratedRegex(ProductNamePatterns.MenWord, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex MenWord();

    [GeneratedRegex(ProductNamePatterns.UnisexWord, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex UnisexWord();

    [GeneratedRegex(@"\s{2,}")]
    private static partial Regex RepeatedSpaces();

    [GeneratedRegex(@"\s+(\))|(\()\s+")]
    private static partial Regex SpaceInsideParentheses();

    [GeneratedRegex(@"\(\s*\)")]
    private static partial Regex EmptyParentheses();

    [GeneratedRegex(@"^[\s\-/|,+·]+|[\s\-/|,+·]+$")]
    private static partial Regex DanglingSeparators();
}
