namespace FragranceCatalog.Application.Sync;

/// <summary>One sync with the reason of every failure, for the admin detail page.</summary>
/// <param name="Run">Outcome and counts.</param>
/// <param name="Errors">Failed pages and steps, in the order they happened.</param>
public sealed record SyncRunDetailDto(SyncRunDto Run, IReadOnlyList<SyncRunErrorDto> Errors);
