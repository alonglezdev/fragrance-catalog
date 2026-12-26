using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Alerts;

/// <summary>A perfume earning less than the minimum profit, or losing money, with what sets its price.</summary>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Name">Name as the supplier wrote it, to search it in the product list.</param>
/// <param name="DisplayName">Name customers see.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the perfume.</param>
/// <param name="PieceCount">Number of pieces when it is a gift set, or null when it is a single bottle.</param>
/// <param name="Cost">Current supplier cost.</param>
/// <param name="SalePrice">Price customers pay.</param>
/// <param name="Profit">Sale price minus cost; negative when it sells at a loss.</param>
/// <param name="IsLowProfit">Whether the profit is under the minimum; always true here, kept so both lists read the same.</param>
/// <param name="AppliedRuleType">What sets the price: the general profit or an exception.</param>
/// <param name="AppliedRuleId">The exception that sets the price, to edit it, or null for the general profit.</param>
/// <param name="Review">Who reviewed the alert and when, or null while it is pending.</param>
public sealed record LowProfitAlertDto(
    Guid ProductId,
    string Name,
    string DisplayName,
    string BrandName,
    int? SizeMl,
    Gender Gender,
    int? PieceCount,
    decimal Cost,
    decimal SalePrice,
    decimal Profit,
    bool IsLowProfit,
    AppliedRuleType AppliedRuleType,
    Guid? AppliedRuleId,
    AlertReviewDto? Review);
