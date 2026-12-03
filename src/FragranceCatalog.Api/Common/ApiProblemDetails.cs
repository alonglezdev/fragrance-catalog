namespace FragranceCatalog.Api.Common;

/// <summary>
/// Shape of every error response, as the OpenAPI document describes it so the frontend can generate its types.
/// The API writes it through ProblemDetails; this type exists only to document it.
/// </summary>
/// <param name="Type">Link to the description of the HTTP status.</param>
/// <param name="Title">Short summary of the status.</param>
/// <param name="Status">HTTP status code.</param>
/// <param name="Errors">
/// Every business error found, each with its code. Absent when the response does not come from the API's own checks,
/// such as a missing session or a body that is not valid JSON.
/// </param>
/// <param name="TraceId">Identifier of the request in the logs.</param>
public sealed record ApiProblemDetails(string? Type, string? Title, int Status, IReadOnlyList<ProblemError>? Errors = null, string? TraceId = null);
