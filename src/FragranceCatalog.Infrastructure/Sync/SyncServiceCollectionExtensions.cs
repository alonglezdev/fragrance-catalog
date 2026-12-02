using FragranceCatalog.Application.Sync;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>Registers the supplier sync and its administration.</summary>
public static class SyncServiceCollectionExtensions
{
    /// <summary>
    /// Registers <see cref="SyncSupplierCatalog"/>, the sync administration use cases and their stores as scoped: each sync runs in
    /// its own scope, so it uses one supplier source from start to end and never shares it with another sync.
    /// <see cref="ISyncJobQueue"/> is not registered here: it belongs to the job host, which must provide it for
    /// <see cref="StartManualSync"/> to resolve.
    /// </summary>
    /// <param name="services">Application services.</param>
    public static IServiceCollection AddCatalogSync(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        return services
            .AddScoped<ICatalogSyncStore, CatalogSyncStore>()
            .AddScoped<ISyncHistoryStore, SyncHistoryStore>()
            .AddScoped<CloseInterruptedSyncRuns>()
            .AddScoped<SyncSupplierCatalog>()
            .AddScoped<StartManualSync>()
            .AddScoped<ListSyncRuns>()
            .AddScoped<GetSyncRun>()
            .AddScoped<GetCurrentSync>();
    }
}
