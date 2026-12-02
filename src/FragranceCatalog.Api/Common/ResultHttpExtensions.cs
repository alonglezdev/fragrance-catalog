using FragranceCatalog.Application.Common;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Common;

/// <summary>
/// Turns use case results into HTTP responses. Failures become ProblemDetails with an "errors" list carrying every error code;
/// the status follows the most specific kind present: not found (404), then conflict (409), then validation (400).
/// </summary>
internal static class ResultHttpExtensions
{
    private const string ErrorsExtension = "errors";

    public static Results<Ok<T>, ProblemHttpResult> ToOkResult<T>(this Result<T> result) =>
        result.IsSuccess ? TypedResults.Ok(result.Value) : result.Errors.ToProblem();

    public static Results<Created<T>, ProblemHttpResult> ToCreatedResult<T>(this Result<T> result) =>
        result.IsSuccess ? TypedResults.Created((string?)null, result.Value) : result.Errors.ToProblem();

    public static Results<NoContent, ProblemHttpResult> ToNoContentResult(this Result result) =>
        result.IsSuccess ? TypedResults.NoContent() : result.Errors.ToProblem();

    public static Results<Accepted, ProblemHttpResult> ToAcceptedResult(this Result result) =>
        result.IsSuccess ? TypedResults.Accepted((string?)null) : result.Errors.ToProblem();

    public static ProblemHttpResult ToProblem(this IReadOnlyList<Error> errors)
    {
        var statusCode = StatusCodeOf(errors);
        return ToProblem(statusCode, errors.Select(error => new ProblemError(error.Code, error.Value, error.Position)).ToList());
    }

    public static ProblemHttpResult ToProblem(int statusCode, IReadOnlyList<ProblemError> errors) =>
        TypedResults.Problem(
            statusCode: statusCode,
            title: TitleOf(statusCode),
            extensions: new Dictionary<string, object?> { [ErrorsExtension] = errors });

    private static int StatusCodeOf(IReadOnlyList<Error> errors)
    {
        if (errors.Any(error => error.Kind == ErrorKind.NotFound))
        {
            return StatusCodes.Status404NotFound;
        }

        return errors.Any(error => error.Kind == ErrorKind.Conflict)
            ? StatusCodes.Status409Conflict
            : StatusCodes.Status400BadRequest;
    }

    private static string TitleOf(int statusCode) => statusCode switch
    {
        StatusCodes.Status404NotFound => "The requested resource does not exist.",
        StatusCodes.Status409Conflict => "The request conflicts with the current state.",
        StatusCodes.Status401Unauthorized => "The credentials are not valid.",
        StatusCodes.Status429TooManyRequests => "Too many attempts; wait and try again.",
        _ => "One or more values are not valid.",
    };
}
