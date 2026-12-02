namespace FragranceCatalog.Application.Catalog;

/// <summary>A visible product with what only its detail page needs.</summary>
/// <param name="Product">The product.</param>
/// <param name="Description">Plain-text description; may be empty.</param>
/// <param name="ImageUrls">Photos in display order.</param>
public sealed record CatalogProductDetails(CatalogProductRecord Product, string Description, IReadOnlyList<string> ImageUrls);
