namespace FragranceCatalog.Domain.Products;

/// <summary>
/// Patterns the supplier uses inside product names. Shared by the import, which reads the size and gender out of the
/// name, and by <see cref="ProductDisplayName"/>, which removes them again for display, so both always agree.
/// </summary>
public static class ProductNamePatterns
{
    /// <summary>A bottle size such as "100ml" or "100 ml"; the number is captured in the group named "size".</summary>
    public const string Milliliters = @"(?<size>\d+)\s?ml(?![a-z])";

    /// <summary>Standalone words that mark a fragrance for women.</summary>
    public const string WomenWord = @"\b(dama|mujer)\b";

    /// <summary>Standalone words that mark a fragrance for men.</summary>
    public const string MenWord = @"\b(caballero|hombre)\b";

    /// <summary>Standalone word that marks a fragrance for anyone.</summary>
    public const string UnisexWord = @"\bunisex\b";
}
