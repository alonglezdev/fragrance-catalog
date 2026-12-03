namespace FragranceCatalog.Api.Common;

/// <summary>Declares in the OpenAPI document which error statuses an endpoint answers with <see cref="ApiProblemDetails"/>.</summary>
internal static class ApiProblemResponses
{
    private const string ProblemContentType = "application/problem+json";

    public static TBuilder ProducesApiProblem<TBuilder>(this TBuilder builder, params int[] statusCodes)
        where TBuilder : IEndpointConventionBuilder
    {
        foreach (var statusCode in statusCodes)
        {
            builder.WithMetadata(new ProducesResponseTypeMetadata(statusCode, typeof(ApiProblemDetails), [ProblemContentType]));
        }

        return builder;
    }
}
