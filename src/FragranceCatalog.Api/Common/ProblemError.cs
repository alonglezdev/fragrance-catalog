namespace FragranceCatalog.Api.Common;

/// <summary>One error inside a ProblemDetails response, so the panel can show each problem next to its field or row.</summary>
/// <param name="Code">Stable name of the problem, such as "RangesHaveGap" or "SyncAlreadyRunning".</param>
/// <param name="Value">The value that caused it, when there is one.</param>
/// <param name="Position">Zero-based row of a submitted list the error belongs to, or null.</param>
public sealed record ProblemError(string Code, string? Value, int? Position);
