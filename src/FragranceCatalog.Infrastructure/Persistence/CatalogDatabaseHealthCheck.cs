using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>Reports whether the API can reach the catalog database, which holds the catalog, the admin accounts and the Hangfire jobs.</summary>
/// <param name="dbContext">Unit of work of the health check run.</param>
internal sealed class CatalogDatabaseHealthCheck(FragranceCatalogDbContext dbContext) : IHealthCheck
{
    private const string UnreachableDescription = "The catalog database cannot be reached.";

    /// <inheritdoc />
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = default)
    {
        var canConnect = await dbContext.Database.CanConnectAsync(cancellationToken);
        return canConnect
            ? HealthCheckResult.Healthy()
            : new HealthCheckResult(context.Registration.FailureStatus, UnreachableDescription);
    }
}
