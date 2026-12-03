using System.Text.Json.Nodes;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace FragranceCatalog.Api.Common;

/// <summary>
/// Publishes every error code as the <c>ApiErrorCode</c> enum and makes <see cref="ProblemError.Code"/> point to it,
/// so the frontend gets the codes as a generated type instead of a hand-written list.
/// </summary>
internal sealed class ApiErrorCodeDocumentTransformer : IOpenApiDocumentTransformer
{
    public const string SchemaName = "ApiErrorCode";

    private const string CodePropertyName = "code";

    public Task TransformAsync(OpenApiDocument document, OpenApiDocumentTransformerContext context, CancellationToken cancellationToken)
    {
        var schemas = document.Components?.Schemas;
        if (schemas is null || !schemas.TryGetValue(nameof(ProblemError), out var problemError) || problemError.Properties is not { } properties)
        {
            return Task.CompletedTask;
        }

        schemas[SchemaName] = new OpenApiSchema
        {
            Type = JsonSchemaType.String,
            Description = "Stable name of a business error; the panel shows a message for each one.",
            Enum = ApiErrorCodes.All.Select(code => (JsonNode)code).ToList(),
        };
        properties[CodePropertyName] = new OpenApiSchemaReference(SchemaName, document);
        return Task.CompletedTask;
    }
}
