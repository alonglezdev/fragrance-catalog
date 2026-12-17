namespace FragranceCatalog.Application.Sync;

/// <summary>The catalog perfume a failed supplier page belongs to, so the panel can name it and lead to it.</summary>
/// <param name="Id">Identifier of the perfume.</param>
/// <param name="Name">Name of the perfume as the supplier writes it, the one the admin product search finds.</param>
/// <param name="BrandName">Brand of the perfume.</param>
public sealed record SyncErrorProductDto(Guid Id, string Name, string BrandName);
