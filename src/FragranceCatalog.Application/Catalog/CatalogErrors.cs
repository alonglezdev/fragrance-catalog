using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Catalog;

/// <summary>Stable codes of the errors the public catalog can return.</summary>
public static class CatalogErrors
{
    /// <summary>Code of a page number below the first page.</summary>
    public const string InvalidPage = nameof(InvalidPage);

    /// <summary>Code of a page size outside the allowed range.</summary>
    public const string InvalidPageSize = nameof(InvalidPageSize);

    /// <summary>Code of a negative price limit, or a minimum above the maximum.</summary>
    public const string InvalidPriceRange = nameof(InvalidPriceRange);

    /// <summary>Code of a brand filter that is not a slug.</summary>
    public const string InvalidBrandSlug = nameof(InvalidBrandSlug);

    /// <summary>Code of an audience that does not exist.</summary>
    public const string UnknownGender = nameof(UnknownGender);

    /// <summary>Code of an order that does not exist.</summary>
    public const string UnknownSort = nameof(UnknownSort);

    /// <summary>Code of a product that does not exist or customers must not see. Both look the same on purpose.</summary>
    public const string ProductNotFound = nameof(ProductNotFound);

    /// <summary>Error for a product customers cannot see.</summary>
    /// <param name="slug">The requested slug.</param>
    public static Error ProductNotFoundFor(string slug) => new(ProductNotFound, ErrorKind.NotFound, slug);
}
