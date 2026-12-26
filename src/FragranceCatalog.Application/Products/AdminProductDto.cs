using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Products;

/// <summary>A product as the admin panel lists it, with internal data that must never reach the public catalog.</summary>
/// <param name="Id">Identifier of the product.</param>
/// <param name="Name">Product name.</param>
/// <param name="DisplayName">Name without the size, gender and "by brand" the supplier repeats in it, for display; <paramref name="Name"/> stays the full name.</param>
/// <param name="BrandId">Brand of the product, to match it with brand rules and filters.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="Gender">Audience of the fragrance.</param>
/// <param name="SizeMl">Bottle size in milliliters, or null when unknown.</param>
/// <param name="PieceCount">Number of pieces when it is a gift set, or null when it is a single bottle.</param>
/// <param name="Cost">Current supplier cost.</param>
/// <param name="SalePrice">Calculated sale price.</param>
/// <param name="CompareAtPrice">Crossed-out price customers see when the applied rule is an offer, or null.</param>
/// <param name="Profit">Sale price minus cost.</param>
/// <param name="IsLowProfit">Whether the profit is below the minimum.</param>
/// <param name="AppliedRuleType">Kind of rule that produced the price.</param>
/// <param name="AppliedRuleId">Identifier of that rule or range; null for the global percentage.</param>
/// <param name="ProductExceptionId">
/// The product's own exception to edit, even if paused or scheduled: the switched-on one first, else the newest.
/// Null when it has none or only expired ones, so the panel offers to create one.
/// </param>
/// <param name="IsAvailable">Whether the supplier has stock.</param>
/// <param name="IsHidden">Whether the administrator hid it.</param>
/// <param name="IsFeatured">Whether the administrator featured it.</param>
/// <param name="IsDiscontinued">Whether it left the supplier catalog.</param>
/// <param name="MainImageUrl">First photo of the product, or null when it has none.</param>
public sealed record AdminProductDto(
    Guid Id,
    string Name,
    string DisplayName,
    Guid BrandId,
    string BrandName,
    Gender Gender,
    int? SizeMl,
    int? PieceCount,
    decimal Cost,
    decimal SalePrice,
    decimal? CompareAtPrice,
    decimal Profit,
    bool IsLowProfit,
    AppliedRuleType AppliedRuleType,
    Guid? AppliedRuleId,
    Guid? ProductExceptionId,
    bool IsAvailable,
    bool IsHidden,
    bool IsFeatured,
    bool IsDiscontinued,
    string? MainImageUrl);
