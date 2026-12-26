using System.Globalization;
using System.Text.RegularExpressions;

namespace FragranceCatalog.Domain.Products;

/// <summary>
/// Short name shown to customers and in the admin lists. The supplier repeats the size, the gender and often the brand
/// ("Libre by Yves Saint Laurent", "Lattafa Asad") inside the name, and all three are already shown on their own, so they
/// are removed.
/// Everything else stays (EDP, EDT, Extrait,
/// Estuche...). The full name is still used where the exact product must be identified, such as the WhatsApp
/// message and the page title.
/// </summary>
public static partial class ProductDisplayName
{
    private const string SetSeparator = "+";
    private const string BrandSuffixWord = "by";

    /// <summary>
    /// Builds the display name. The size is removed only when the name states a single size equal to
    /// <paramref name="sizeMl"/> and is not a set joined with "+", because in a set each size describes a different
    /// piece. Only the words of the product's own <paramref name="gender"/> are removed. "by" followed by the product's
    /// own brand is removed, ignoring case; "by" followed by another name ("Dolce by D&amp;G" of Dolce &amp; Gabbana)
    /// stays, because it is then part of the fragrance's name. The brand is also removed when the name starts with it as
    /// whole words, ignoring case, so the card does not repeat it under the brand line, unless "by" follows it ("Guess by
    /// Marciano"), because then the brand is part of the line's name, or when only the concentration would be left ("Coach
    /// EDP"), because the brand is then the fragrance's name; the same holds when only the set words would be left
    /// ("Coach Estuche 3 Piezas"). A gift set is named by its <see cref="GiftSet.Title"/>, without its list of pieces and
    /// without "Estuche N Piezas" or "+ Travel" ("212 Heroes"), because the pieces and the piece count are shown on their
    /// own; when nothing but those words would be left, the set keeps its brand ("Ferrioni"). The concentration of its main
    /// bottle, which the supplier states in the first piece, closes the name ("212 Heroes EDP") unless the title already
    /// has it, because the same set may exist in two concentrations; a set whose first piece states none is named without
    /// it. Calculated on every read, never stored.
    /// </summary>
    /// <param name="name">Full product name from the supplier.</param>
    /// <param name="brandName">Name of the product's brand.</param>
    /// <param name="sizeMl">Bottle size read from the name, or null when unknown.</param>
    /// <param name="gender">Audience of the fragrance.</param>
    /// <returns>The cleaned name, or <paramref name="name"/> when nothing would be left.</returns>
    public static string Of(string name, string brandName, int? sizeMl, Gender gender)
    {
        ArgumentNullException.ThrowIfNull(name);
        ArgumentNullException.ThrowIfNull(brandName);

        var trimmedBrandName = brandName.Trim();
        var giftSet = ProductGiftSet.Of(name, trimmedBrandName);
        var withoutBrandSuffix = RemoveBrandSuffix(giftSet.Title, trimmedBrandName);
        var displayName = RemoveSizeAndGender(RemoveBrandPrefix(withoutBrandSuffix, trimmedBrandName), sizeMl, gender);
        if (giftSet.IsGiftSet && NameOfGiftSet(giftSet, displayName, RemoveSizeAndGender(withoutBrandSuffix, sizeMl, gender)) is { } giftSetName)
        {
            return giftSetName;
        }

        if (OnlyConcentration().IsMatch(displayName) || OnlyGiftSetWords().IsMatch(displayName))
        {
            displayName = RemoveSizeAndGender(withoutBrandSuffix, sizeMl, gender);
        }

        return displayName.Length == 0 ? name : displayName;
    }

    private static string? NameOfGiftSet(GiftSet giftSet, string titleWithoutBrand, string title)
    {
        var name = new[] { titleWithoutBrand, title }.Select(RemoveGiftSetWords).FirstOrDefault(IsMeaningful);
        return name is null ? null : WithConcentration(name, giftSet);
    }

    private static string RemoveGiftSetWords(string name) => Tidy(GiftSetWords().Replace(name, string.Empty));

    private static string WithConcentration(string name, GiftSet giftSet)
    {
        var concentration = LeadingConcentration().Match(giftSet.Pieces.FirstOrDefault() ?? string.Empty).Value;
        var isAlreadyInName = concentration.Length == 0 || Regex.IsMatch(name, $@"\b{Regex.Escape(concentration)}\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        return isAlreadyInName ? name : $"{name} {concentration}";
    }

    private static bool IsMeaningful(string displayName) =>
        displayName.Length > 0 && !OnlyConcentration().IsMatch(displayName);

    private static string RemoveSizeAndGender(string name, int? sizeMl, Gender gender)
    {
        var withoutSize = RemoveSize(name, sizeMl);
        var withoutGender = GenderWordOf(gender)?.Replace(withoutSize, string.Empty) ?? withoutSize;
        return Tidy(withoutGender);
    }

    private static string RemoveBrandSuffix(string name, string brandName)
    {
        if (brandName.Length == 0)
        {
            return name;
        }

        var brandSuffix = BrandSuffixWords()
            .Matches(name)
            .FirstOrDefault(byWord => IsFollowedByBrand(name, byWord.Index + byWord.Length, brandName));

        return brandSuffix is null ? name : name.Remove(brandSuffix.Index, brandSuffix.Length + brandName.Length);
    }

    private static string RemoveBrandPrefix(string name, string brandName)
    {
        if (brandName.Length == 0 || !IsFollowedByBrand(name, 0, brandName))
        {
            return name;
        }

        var afterBrand = name[brandName.Length..];
        return LeadingBrandSuffixWord().IsMatch(afterBrand) ? name : afterBrand;
    }

    private static bool IsFollowedByBrand(string name, int brandStart, string brandName)
    {
        var brandEnd = brandStart + brandName.Length;
        if (brandEnd > name.Length)
        {
            return false;
        }

        var startsWithBrand = string.Compare(name, brandStart, brandName, 0, brandName.Length, StringComparison.OrdinalIgnoreCase) == 0;
        var endsAtWordBoundary = brandEnd == name.Length || !char.IsLetterOrDigit(name[brandEnd]);

        return startsWithBrand && endsAtWordBoundary;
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

    [GeneratedRegex(@"\b" + BrandSuffixWord + @"\s+", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex BrandSuffixWords();

    [GeneratedRegex(@"^\s+" + BrandSuffixWord + @"\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex LeadingBrandSuffixWord();

    [GeneratedRegex(
        @"^(?:(?:eau\s+de\s+(?:parfum|toilette|cologne)|eau\s+fra[iî]che|extrait(?:\s+de\s+parfum)?|parfum|perfume|edp|edt|edc|cologne|elixir|intense|absolue?)(?:\s+|$))+$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex OnlyConcentration();

    [GeneratedRegex(
        @"^(?:eau\s+de\s+(?:parfum|toilette|cologne)|extrait(?:\s+de\s+parfum)?|parfum|edp|edt|edc|elixir)\b",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex LeadingConcentration();

    [GeneratedRegex(@"\bestuche\s+\d+\s+piezas\b|\+\s*travel\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex GiftSetWords();

    [GeneratedRegex(@"^(?:navidad\s+)?estuche\s+\d+\s+piezas$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex OnlyGiftSetWords();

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
