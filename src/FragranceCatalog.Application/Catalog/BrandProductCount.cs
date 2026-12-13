using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>A brand and how many of its products customers can see, to rank brands by what the store offers of them.</summary>
/// <param name="Slug">Public URL identifier of the brand.</param>
/// <param name="Name">Brand name.</param>
/// <param name="VisibleProductCount">Products of the brand that are available, not discontinued and not hidden; at least one.</param>
public sealed record BrandProductCount(Slug Slug, string Name, int VisibleProductCount);
