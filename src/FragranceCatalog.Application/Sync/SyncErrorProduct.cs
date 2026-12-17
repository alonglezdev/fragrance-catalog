namespace FragranceCatalog.Application.Sync;

/// <summary>A catalog perfume found by the supplier page it is read from.</summary>
/// <param name="SourceUrl">Supplier page of the perfume.</param>
/// <param name="Product">The perfume.</param>
public sealed record SyncErrorProduct(string SourceUrl, SyncErrorProductDto Product);
