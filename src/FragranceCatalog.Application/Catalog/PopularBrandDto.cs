namespace FragranceCatalog.Application.Catalog;

/// <summary>A brand in the public list of popular brands.</summary>
/// <param name="Slug">Public URL identifier, to open the list filtered by the brand.</param>
/// <param name="Name">Brand name.</param>
/// <param name="ProductCount">How many of its perfumes customers can see.</param>
public sealed record PopularBrandDto(string Slug, string Name, int ProductCount);
