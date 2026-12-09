using FragranceCatalog.Application.Settings;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Infrastructure.Persistence;
using Hangfire;
using Hangfire.PostgreSql;
using Hangfire.PostgreSql.Factories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>Registers the background job host of the sync: Hangfire with PostgreSQL storage, running inside the API.</summary>
public static class SyncJobServiceCollectionExtensions
{
    /// <summary>
    /// Registers Hangfire storage in the catalog database (its own schema, created by Hangfire), the job server, the daily schedule,
    /// the manual sync queue and the startup work that closes interrupted runs and deletes their jobs before the server takes any job.
    /// Built for a single API instance: the server lives in the API and startup treats any running sync as interrupted.
    /// The storage is registered in dependency injection instead of Hangfire's static <c>JobStorage.Current</c>, so every host built in
    /// the same process, as in the integration tests, uses its own database.
    /// </summary>
    /// <param name="services">Application services.</param>
    /// <param name="configuration">Configuration holding the catalog connection string and the "Sync" section.</param>
    public static IServiceCollection AddSyncJobs(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(PersistenceServiceCollectionExtensions.ConnectionStringName)
            ?? throw new InvalidOperationException($"Connection string '{PersistenceServiceCollectionExtensions.ConnectionStringName}' is not configured.");

        services.AddOptions<SyncJobOptions>().Bind(configuration.GetSection(SyncJobOptions.SectionName));
        services.AddSingleton<JobStorage>(_ => CreateStorage(connectionString));
        services.AddHangfire(hangfire => hangfire
            .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
            .UseSimpleAssemblyNameTypeSerializer()
            .UseRecommendedSerializerSettings());
        services.AddHostedService<SyncStartupService>();
        services.AddHangfireServer();
        return services
            .AddScoped<InterruptedSyncJobs>()
            .AddScoped<ISyncScheduler, HangfireSyncScheduler>()
            .AddScoped<ISyncJobQueue, HangfireSyncJobQueue>();
    }

    private static PostgreSqlStorage CreateStorage(string connectionString)
    {
        var options = new PostgreSqlStorageOptions();
        return new PostgreSqlStorage(new NpgsqlConnectionFactory(connectionString, options), options);
    }
}
