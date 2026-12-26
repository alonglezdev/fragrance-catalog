using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Sync;

/// <summary>The catalog perfume a failed supplier page belongs to, so the panel can name it and lead to it.</summary>
/// <param name="Id">Identifier of the perfume.</param>
/// <param name="Name">Name of the perfume as the supplier writes it, the one the admin product search finds.</param>
/// <param name="DisplayName">Name customers see.</param>
/// <param name="SizeMl">Bottle size, or null when unknown.</param>
/// <param name="Gender">Audience of the perfume.</param>
/// <param name="PieceCount">Number of pieces when it is a gift set, or null when it is a single bottle.</param>
/// <param name="BrandName">Brand of the perfume.</param>
public sealed record SyncErrorProductDto(Guid Id, string Name, string DisplayName, int? SizeMl, Gender Gender, int? PieceCount, string BrandName);
