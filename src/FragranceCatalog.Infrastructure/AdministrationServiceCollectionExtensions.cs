using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Dashboard;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Products;
using FragranceCatalog.Application.Settings;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Infrastructure.Alerts;
using FragranceCatalog.Infrastructure.Pricing;
using FragranceCatalog.Infrastructure.Products;
using FragranceCatalog.Infrastructure.Settings;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Infrastructure;

/// <summary>Registers the administration use cases and the stores behind them.</summary>
public static class AdministrationServiceCollectionExtensions
{
    /// <summary>
    /// Registers everything as scoped, one unit of work per request. <see cref="ISyncScheduler"/> is not registered here:
    /// it belongs to the job host, which must provide it for <see cref="UpdateSyncSettings"/> and <see cref="GetSyncSchedule"/> to resolve.
    /// </summary>
    /// <param name="services">Application services.</param>
    public static IServiceCollection AddAdministration(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.TryAddScoped<PricingStore>();
        services.AddScoped<IPricingStore>(provider => provider.GetRequiredService<PricingStore>());
        services.TryAddScoped<IPricingReader>(provider => provider.GetRequiredService<PricingStore>());
        services.AddScoped<IAdminProductStore, AdminProductStore>();
        services.AddScoped<IPricingAlertStore, PricingAlertStore>();
        services.AddScoped<ISettingsStore, SettingsStore>();
        return services.AddAdministrationUseCases();
    }

    private static IServiceCollection AddAdministrationUseCases(this IServiceCollection services) => services
        .AddScoped<GetPricingConfiguration>()
        .AddScoped<UpdatePricingSettings>()
        .AddScoped<ReplacePriceRanges>()
        .AddScoped<UpdateGeneralPricing>()
        .AddScoped<CreatePricingRule>()
        .AddScoped<UpdatePricingRule>()
        .AddScoped<SetPricingRuleActive>()
        .AddScoped<DeletePricingRule>()
        .AddScoped<PreviewPricingChange>()
        .AddScoped<ListAdminProducts>()
        .AddScoped<ListAdminBrands>()
        .AddScoped<SetProductVisibility>()
        .AddScoped<ChangeProductsInBatch>()
        .AddScoped<SetProductFeatured>()
        .AddScoped<PricingAlertFinder>()
        .AddScoped<GetPricingAlerts>()
        .AddScoped<CountPendingAlerts>()
        .AddScoped<ReviewPricingAlerts>()
        .AddScoped<UndoPricingAlertReviews>()
        .AddScoped<GetDashboard>()
        .AddScoped<GetSyncSettings>()
        .AddScoped<UpdateSyncSettings>()
        .AddScoped<GetSyncSchedule>()
        .AddScoped<ScheduleDailySync>()
        .AddScoped<GetStoreSettings>()
        .AddScoped<UpdateStoreSettings>();
}
