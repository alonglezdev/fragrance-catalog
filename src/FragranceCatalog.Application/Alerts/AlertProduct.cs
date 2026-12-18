using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Alerts;

/// <summary>A perfume still in the supplier catalog, with what the alerts need to price it and to name it.</summary>
/// <param name="ProductId">Identifier of the perfume.</param>
/// <param name="Name">Name as the supplier wrote it.</param>
/// <param name="BrandId">Brand, for the brand exceptions.</param>
/// <param name="BrandName">Brand name.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the fragrance.</param>
/// <param name="Cost">Current supplier cost.</param>
public sealed record AlertProduct(Guid ProductId, string Name, Guid BrandId, string BrandName, int? SizeMl, Gender Gender, decimal Cost);
