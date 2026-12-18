using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Alerts;

/// <summary>A perfume whose cost changed in the last finished update.</summary>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Name">Name as the supplier wrote it.</param>
/// <param name="BrandId">Brand, for the brand exceptions.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the fragrance.</param>
/// <param name="PreviousCost">Cost before that update.</param>
/// <param name="CurrentCost">Cost after that update.</param>
public sealed record CostChange(
    Guid ProductId,
    string Name,
    Guid BrandId,
    string BrandName,
    int? SizeMl,
    Gender Gender,
    decimal PreviousCost,
    decimal CurrentCost);
