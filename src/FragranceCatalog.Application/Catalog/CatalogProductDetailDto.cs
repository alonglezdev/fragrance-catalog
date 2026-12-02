using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>A product's public page. Public: it must never carry cost, profit, rules or supplier data.</summary>
/// <param name="Slug">Public URL identifier.</param>
/// <param name="Name">Product name.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="BrandSlug">Public URL identifier of the brand.</param>
/// <param name="Gender">Audience of the fragrance.</param>
/// <param name="SizeMl">Bottle size in milliliters, or null when unknown.</param>
/// <param name="Description">Plain-text description; may be empty.</param>
/// <param name="ImageUrls">Photos in display order.</param>
/// <param name="Price">Final price for the customer.</param>
/// <param name="IsOnSale">Whether the supplier currently has this product on offer; tells the customer there is a deal without revealing any cost.</param>
/// <param name="WhatsAppUrl">Link to buy through WhatsApp, or null to hide the button.</param>
public sealed record CatalogProductDetailDto(
    string Slug,
    string Name,
    string BrandName,
    string BrandSlug,
    Gender Gender,
    int? SizeMl,
    string Description,
    IReadOnlyList<string> ImageUrls,
    decimal Price,
    bool IsOnSale,
    string? WhatsAppUrl);
