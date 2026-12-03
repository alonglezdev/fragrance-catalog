using System.Text.Json.Serialization;
using FragranceCatalog.Api.Authentication;
using FragranceCatalog.Api.Common;
using FragranceCatalog.Infrastructure.Persistence;

namespace FragranceCatalog.Api;

/// <summary>Registers the HTTP layer: ProblemDetails, JSON, OpenAPI, CORS, reverse proxy headers, health checks and the admin sign-in.</summary>
internal static class ApiServiceCollectionExtensions
{
    public static IServiceCollection AddApi(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddProblemDetails();
        services.ConfigureHttpJsonOptions(json =>
        {
            json.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
            json.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
        });
        services.AddOpenApi(openApi => openApi.AddDocumentTransformer<ApiErrorCodeDocumentTransformer>());
        services.AddFrontendCors(configuration);
        services.AddReverseProxySupport(configuration);
        services.AddHealthChecks().AddCatalogDatabaseCheck();
        return services.AddAdminAuthentication(configuration);
    }

    private static void AddFrontendCors(this IServiceCollection services, IConfiguration configuration)
    {
        var allowedOrigins = configuration.GetSection(FrontendCorsOptions.SectionName).Get<FrontendCorsOptions>()?.AllowedOrigins ?? [];
        services.AddCors(cors => cors.AddDefaultPolicy(policy => policy
            .WithOrigins([.. allowedOrigins])
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials()));
    }
}
