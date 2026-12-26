using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>A perfume that sells below its cost today.</summary>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Name">Name as the supplier wrote it, to search it in the product list.</param>
/// <param name="DisplayName">Name customers see.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the perfume.</param>
/// <param name="Profit">Profit of the current price, below zero.</param>
/// <param name="AppliedRuleType">What sets the price.</param>
/// <param name="AppliedRuleId">Exception that sets the price, or null under the general profit.</param>
public sealed record LossProductDto(
    Guid ProductId,
    string Name,
    string DisplayName,
    int? SizeMl,
    Gender Gender,
    decimal Profit,
    AppliedRuleType AppliedRuleType,
    Guid? AppliedRuleId);
