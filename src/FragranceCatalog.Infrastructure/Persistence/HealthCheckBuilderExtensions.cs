using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>Adds the health checks of the infrastructure.</summary>
public static class HealthCheckBuilderExtensions
{
    /// <summary>Name the PostgreSQL check is reported under.</summary>
    public const string CatalogDatabaseCheckName = "postgresql";

    /// <summary>Checks that the catalog database accepts connections.</summary>
    /// <param name="builder">Health checks of the API.</param>
    public static IHealthChecksBuilder AddCatalogDatabaseCheck(this IHealthChecksBuilder builder) =>
        builder.AddCheck<CatalogDatabaseHealthCheck>(CatalogDatabaseCheckName);
}
