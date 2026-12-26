using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Pricing;

/// <summary>A product whose price, or crossed-out offer price, would change.</summary>
/// <param name="ProductId">Identifier of the product.</param>
/// <param name="Name">Product name.</param>
/// <param name="DisplayName">Name without the size, gender and "by brand" the supplier repeats in it, for display; Name stays the full name.</param>
/// <param name="SizeMl">Bottle size in milliliters, or null when unknown.</param>
/// <param name="Gender">Audience of the perfume.</param>
/// <param name="PieceCount">Number of pieces when it is a gift set, or null when it is a single bottle.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="Cost">Current supplier cost.</param>
/// <param name="CurrentPrice">Sale price today.</param>
/// <param name="ProposedPrice">Sale price with the change.</param>
/// <param name="CurrentCompareAtPrice">Crossed-out price customers see today when an offer applies, or null.</param>
/// <param name="ProposedCompareAtPrice">Crossed-out price customers would see with the change, or null.</param>
/// <param name="ProposedProfit">Profit with the change.</param>
/// <param name="IsLowProfit">Whether the change would leave the profit below the minimum.</param>
public sealed record PricingPreviewItemDto(
    Guid ProductId,
    string Name,
    string DisplayName,
    int? SizeMl,
    Gender Gender,
    int? PieceCount,
    string BrandName,
    decimal Cost,
    decimal CurrentPrice,
    decimal ProposedPrice,
    decimal? CurrentCompareAtPrice,
    decimal? ProposedCompareAtPrice,
    decimal ProposedProfit,
    bool IsLowProfit);
