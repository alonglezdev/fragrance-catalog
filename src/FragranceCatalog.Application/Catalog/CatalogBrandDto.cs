namespace FragranceCatalog.Application.Catalog;

/// <summary>A brand in the public list.</summary>
/// <param name="Slug">Public URL identifier.</param>
/// <param name="Name">Brand name.</param>
public sealed record CatalogBrandDto(string Slug, string Name);
