using FragranceCatalog.Api.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Settings;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Settings;

/// <summary>The three single-row settings the administrator edits, under /api/admin/settings. Saving the sync settings reschedules the daily job.</summary>
internal static class AdminSettingsEndpoints
{
    public static RouteGroupBuilder MapAdminSettingsEndpoints(this RouteGroupBuilder admin)
    {
        var settings = admin.MapGroup("/settings").WithTags("Admin settings");
        settings.MapGet("/pricing", GetPricingSettingsAsync);
        settings.MapPut("/pricing", UpdatePricingSettingsAsync).ProducesApiProblem(StatusCodes.Status400BadRequest);
        settings.MapGet("/sync", GetSyncSettingsAsync);
        settings.MapPut("/sync", UpdateSyncSettingsAsync).ProducesApiProblem(StatusCodes.Status400BadRequest);
        settings.MapGet("/store", GetStoreSettingsAsync);
        settings.MapPut("/store", UpdateStoreSettingsAsync).ProducesApiProblem(StatusCodes.Status400BadRequest);
        return admin;
    }

    private static async Task<Ok<PricingSettingsDto>> GetPricingSettingsAsync(GetPricingConfiguration getConfiguration, CancellationToken cancellationToken) =>
        TypedResults.Ok((await getConfiguration.ExecuteAsync(cancellationToken)).Settings);

    private static async Task<Results<Ok<PricingSettingsDto>, ProblemHttpResult>> UpdatePricingSettingsAsync(
        PricingSettingsValues values,
        UpdatePricingSettings updatePricingSettings,
        CancellationToken cancellationToken) =>
        (await updatePricingSettings.ExecuteAsync(values, cancellationToken)).ToOkResult();

    private static async Task<Ok<SyncSettingsDto>> GetSyncSettingsAsync(GetSyncSettings getSyncSettings, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getSyncSettings.ExecuteAsync(cancellationToken));

    private static async Task<Results<Ok<SyncSettingsDto>, ProblemHttpResult>> UpdateSyncSettingsAsync(
        SyncSettingsValues values,
        UpdateSyncSettings updateSyncSettings,
        CancellationToken cancellationToken) =>
        (await updateSyncSettings.ExecuteAsync(values, cancellationToken)).ToOkResult();

    private static async Task<Ok<StoreSettingsDto>> GetStoreSettingsAsync(GetStoreSettings getStoreSettings, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getStoreSettings.ExecuteAsync(cancellationToken));

    private static async Task<Results<Ok<StoreSettingsDto>, ProblemHttpResult>> UpdateStoreSettingsAsync(
        StoreSettingsValues values,
        UpdateStoreSettings updateStoreSettings,
        CancellationToken cancellationToken) =>
        (await updateStoreSettings.ExecuteAsync(values, cancellationToken)).ToOkResult();
}
