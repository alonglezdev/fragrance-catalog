namespace FragranceCatalog.Application.Products;

/// <summary>A brand the administrator can target with a pricing rule, whether or not customers currently see any of its products.</summary>
/// <param name="Id">Identifier the pricing rules use.</param>
/// <param name="Name">Brand name.</param>
/// <param name="Slug">Public URL identifier, the same one the catalog filters by.</param>
public sealed record AdminBrandDto(Guid Id, string Name, string Slug);
