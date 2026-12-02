using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace FragranceCatalog.Infrastructure.Tests.Persistence;

public sealed class CatalogDatabaseHealthCheckTests(PostgresDatabaseFixture database)
{
    private const string UnreachableDatabase = "Host=127.0.0.1;Port=1;Database=none;Username=none;Password=none;Timeout=1";

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task CheckHealthAsync_ReachableDatabase_IsHealthy()
    {
        await using var context = database.CreateDbContext();

        var result = await new CatalogDatabaseHealthCheck(context).CheckHealthAsync(ContextFor(HealthStatus.Unhealthy), Token);

        result.Status.ShouldBe(HealthStatus.Healthy);
    }

    [Fact]
    public async Task CheckHealthAsync_UnreachableDatabase_ReportsTheRegisteredFailureStatus()
    {
        var options = new DbContextOptionsBuilder<FragranceCatalogDbContext>();
        options.UseCatalogDatabase(UnreachableDatabase);
        await using var context = new FragranceCatalogDbContext(options.Options);

        var result = await new CatalogDatabaseHealthCheck(context).CheckHealthAsync(ContextFor(HealthStatus.Unhealthy), Token);

        result.Status.ShouldBe(HealthStatus.Unhealthy);
        result.Description.ShouldNotBeNullOrWhiteSpace();
    }

    private static HealthCheckContext ContextFor(HealthStatus failureStatus) => new()
    {
        Registration = new HealthCheckRegistration(HealthCheckBuilderExtensions.CatalogDatabaseCheckName, _ => null!, failureStatus, null),
    };
}
