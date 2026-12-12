using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>A product in a public list. Public: it must never carry cost, profit, rules or supplier data.</summary>
/// <param name="Slug">Public URL identifier.</param>
/// <param name="Name">Product name.</param>
/// <param name="DisplayName">Name without the size, gender and "by brand" the supplier repeats in it, for display; <paramref name="Name"/> stays the full name.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="BrandSlug">Public URL identifier of the brand.</param>
/// <param name="Gender">Audience of the fragrance.</param>
/// <param name="SizeMl">Bottle size in milliliters, or null when unknown.</param>
/// <param name="IsGiftSet">Whether the product is a gift set of several pieces sold together; its <paramref name="SizeMl"/> then describes only one piece, so it is shown by its pieces.</param>
/// <param name="PieceCount">Number of pieces of the gift set, or null when it is not a set.</param>
/// <param name="Pieces">Each piece of the gift set as the name states it ("EDP 80ml", "Locion Corporal 100ml"); empty when it is not a set.</param>
/// <param name="Price">Final price for the customer.</param>
/// <param name="CompareAtPrice">Price before the store's offer, shown crossed out; null when the product has no offer.</param>
/// <param name="IsOnSale">Whether the store has this product on offer, which is the same as having <paramref name="CompareAtPrice"/>; supplier discounts do not count.</param>
/// <param name="MainImageUrl">Main photo, or null when it has none.</param>
/// <param name="WhatsAppUrl">Link to buy through WhatsApp, or null to hide the button.</param>
public sealed record CatalogProductDto(
    string Slug,
    string Name,
    string DisplayName,
    string BrandName,
    string BrandSlug,
    Gender Gender,
    int? SizeMl,
    bool IsGiftSet,
    int? PieceCount,
    IReadOnlyList<string> Pieces,
    decimal Price,
    decimal? CompareAtPrice,
    bool IsOnSale,
    string? MainImageUrl,
    string? WhatsAppUrl);
