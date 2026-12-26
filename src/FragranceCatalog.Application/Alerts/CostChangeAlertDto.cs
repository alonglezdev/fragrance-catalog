using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Alerts;

/// <summary>
/// A perfume whose cost moved more than the alert percent in the last finished update, with the price and profit that
/// follow from the new cost and what sets them, so the owner can decide without leaving the alert.
/// </summary>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Name">Name as the supplier wrote it, to search it in the product list.</param>
/// <param name="DisplayName">Name customers see.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the perfume.</param>
/// <param name="PieceCount">Number of pieces when it is a gift set, or null when it is a single bottle.</param>
/// <param name="PreviousCost">Cost before that update.</param>
/// <param name="CurrentCost">Cost after that update.</param>
/// <param name="ChangePercent">Signed change, to 2 decimals; negative when the cost went down.</param>
/// <param name="SalePrice">Price customers pay with the new cost.</param>
/// <param name="Profit">Profit with the new cost; negative when it sells at a loss.</param>
/// <param name="IsLowProfit">Whether that profit is under the minimum.</param>
/// <param name="AppliedRuleType">What sets the price: the general profit or an exception.</param>
/// <param name="AppliedRuleId">The exception that sets the price, to edit it, or null for the general profit.</param>
/// <param name="Review">Who reviewed the alert and when, or null while it is pending.</param>
public sealed record CostChangeAlertDto(
    Guid ProductId,
    string Name,
    string DisplayName,
    string BrandName,
    int? SizeMl,
    Gender Gender,
    int? PieceCount,
    decimal PreviousCost,
    decimal CurrentCost,
    decimal ChangePercent,
    decimal SalePrice,
    decimal Profit,
    bool IsLowProfit,
    AppliedRuleType AppliedRuleType,
    Guid? AppliedRuleId,
    AlertReviewDto? Review);
