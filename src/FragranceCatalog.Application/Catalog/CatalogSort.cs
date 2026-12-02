namespace FragranceCatalog.Application.Catalog;

/// <summary>Order of the public product list.</summary>
public enum CatalogSort
{
    /// <summary>Alphabetical by product name.</summary>
    Name,

    /// <summary>Cheapest first, by calculated sale price.</summary>
    PriceAscending,

    /// <summary>Most expensive first, by calculated sale price.</summary>
    PriceDescending,
}
