using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>A visible product before pricing. It carries the cost to calculate the price, so it must never be returned to customers: public DTOs are built from it.</summary>
/// <param name="Id">Identifier of the product.</param>
/// <param name="Slug">Public URL identifier.</param>
/// <param name="Name">Product name.</param>
/// <param name="BrandId">Brand of the product.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="BrandSlug">Public URL identifier of the brand.</param>
/// <param name="Gender">Audience of the fragrance.</param>
/// <param name="SizeMl">Bottle size in milliliters, or null when unknown.</param>
/// <param name="Cost">Current supplier cost; internal.</param>
/// <param name="IsOnSale">Whether the supplier's current price is an offer.</param>
/// <param name="MainImageUrl">Main photo, or null when it has none.</param>
public sealed record CatalogProductRecord(
    Guid Id,
    Slug Slug,
    string Name,
    Guid BrandId,
    string BrandName,
    Slug BrandSlug,
    Gender Gender,
    int? SizeMl,
    decimal Cost,
    bool IsOnSale,
    string? MainImageUrl);
