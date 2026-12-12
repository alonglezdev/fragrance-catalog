namespace FragranceCatalog.Application.Catalog;

/// <summary>A visible product that could be suggested beside another one, with the description its olfactory family is read from.</summary>
/// <param name="Product">The product.</param>
/// <param name="Description">Plain-text description; may be empty.</param>
public sealed record RelatedProductCandidate(CatalogProductRecord Product, string Description);
