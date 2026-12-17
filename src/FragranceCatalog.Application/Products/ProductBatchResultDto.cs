namespace FragranceCatalog.Application.Products;

/// <summary>What a batch changed, so the panel can tell the administrator.</summary>
/// <param name="ChangedCount">Products that changed, such as visible ones that are now hidden.</param>
/// <param name="UnchangedCount">Products that were already as asked, such as ones that were already hidden.</param>
public sealed record ProductBatchResultDto(int ChangedCount, int UnchangedCount);
