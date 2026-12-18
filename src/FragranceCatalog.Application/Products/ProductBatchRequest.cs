namespace FragranceCatalog.Application.Products;

/// <summary>Products the administrator selected and what to do to all of them.</summary>
/// <param name="ProductIds">Selected products; repeated identifiers count once.</param>
/// <param name="Action">What to do to them.</param>
public sealed record ProductBatchRequest(IReadOnlyList<Guid> ProductIds, ProductBatchAction Action);
