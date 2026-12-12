using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>Filters the database can apply. Price filters are not here because the sale price is calculated, never stored.</summary>
/// <param name="Search">Words that must all appear in the product or brand name, in any order and ignoring case and accents, since many supplier names omit the brand; null for all.</param>
/// <param name="BrandSlug">Only this brand, or null for all.</param>
/// <param name="Gender">Only this audience, or null for all.</param>
public sealed record CatalogProductFilter(string? Search, Slug? BrandSlug, Gender? Gender);
