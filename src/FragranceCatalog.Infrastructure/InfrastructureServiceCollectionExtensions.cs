using FragranceCatalog.Infrastructure.Catalog;
using FragranceCatalog.Infrastructure.Persistence;
using FragranceCatalog.Infrastructure.Suppliers.Magna;
using FragranceCatalog.Infrastructure.Sync;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Infrastructure;

/// <summary>Registers every feature of the backend with its stores, the Magna reader and the sync jobs.</summary>
public static class InfrastructureServiceCollectionExtensions
{
    /// <summary>Registers persistence, the public catalog, the administration, the supplier sync and its Hangfire jobs.</summary>
    /// <param name="services">Application services.</param>
    /// <param name="configuration">Configuration with the connection string and the Magna settings.</param>
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration) => services
        .AddPersistence(configuration)
        .AddPublicCatalog()
        .AddAdministration()
        .AddMagnaCatalogSource(configuration)
        .AddCatalogSync()
        .AddSyncJobs(configuration);
}
