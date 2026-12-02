using FragranceCatalog.Api.Authentication;
using FragranceCatalog.Api.Catalog;
using FragranceCatalog.Api.Pricing;
using FragranceCatalog.Api.Products;
using FragranceCatalog.Api.Settings;
using FragranceCatalog.Api.Sync;
using Hangfire;
using Scalar.AspNetCore;

namespace FragranceCatalog.Api;

/// <summary>Builds the request pipeline and maps every endpoint of the API.</summary>
internal static class WebApplicationExtensions
{
    private const string HangfireDashboardPath = "/hangfire";

    public static WebApplication UseApi(this WebApplication app)
    {
        app.UseExceptionHandler();
        app.UseStatusCodePages();
        app.UseCors();
        app.UseAuthentication();
        app.UseAuthorization();
        app.UseRateLimiter();
        return app;
    }

    public static WebApplication MapApiEndpoints(this WebApplication app)
    {
        app.MapCatalogEndpoints();
        app.MapAuthenticationEndpoints();
        app.MapGroup("/api/admin")
            .RequireAuthorization(AdminAuthorization.PolicyName)
            .MapAdminPricingEndpoints()
            .MapAdminProductEndpoints()
            .MapAdminSyncEndpoints()
            .MapAdminSettingsEndpoints();
        app.MapHangfireDashboardWithAuthorizationPolicy(AdminAuthorization.PolicyName, HangfireDashboardPath);
        app.MapDevelopmentApiReference();
        return app;
    }

    private static void MapDevelopmentApiReference(this WebApplication app)
    {
        if (!app.Environment.IsDevelopment())
        {
            return;
        }

        app.MapOpenApi();
        app.MapScalarApiReference();
    }
}
