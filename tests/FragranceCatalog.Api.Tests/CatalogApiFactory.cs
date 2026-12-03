using FragranceCatalog.Application.Sync;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Npgsql;
using NSubstitute;

namespace FragranceCatalog.Api.Tests;

public sealed class CatalogApiFactory(string connectionString, bool usesHangfireJobQueue, string? adminName = CatalogApiFactory.AdminName) : WebApplicationFactory<Program>
{
    public const string AdminEmail = "admin@example.com";
    public const string AdminPassword = "Test-Passw0rd!";
    public const string AdminName = "Ana";

    private static readonly Uri _httpsBaseAddress = new("https://localhost");

    public ISyncJobQueue SyncJobQueue { get; } = Substitute.For<ISyncJobQueue>();

    public static async Task<CatalogApiFactory> CreateWithMigratedDatabaseAsync(
        PostgresContainerFixture postgres,
        CancellationToken cancellationToken,
        bool usesHangfireJobQueue = false)
    {
        var factory = new CatalogApiFactory(await postgres.CreateDatabaseAsync(cancellationToken), usesHangfireJobQueue);
        await using var context = factory.CreateDbContext();
        await context.Database.MigrateAsync(cancellationToken);
        return factory;
    }

    public FragranceCatalogDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<FragranceCatalogDbContext>();
        options.UseCatalogDatabase(connectionString);
        return new FragranceCatalogDbContext(options.Options);
    }

    public CatalogApiFactory WithAdminName(string? name) => new(connectionString, usesHangfireJobQueue, name);

    public HttpClient CreateHttpsClient() => CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = _httpsBaseAddress });

    public async Task<HttpClient> CreateSignedInClientAsync(CancellationToken cancellationToken)
    {
        var client = CreateHttpsClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new { Email = AdminEmail, Password = AdminPassword, RememberMe = false }, cancellationToken);
        response.EnsureSuccessStatusCode();
        return client;
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await using var connection = new NpgsqlConnection(connectionString);
        NpgsqlConnection.ClearPool(connection);
    }

    private static void RemoveHangfireServer(IServiceCollection services)
    {
        var hangfireServerAssembly = typeof(Hangfire.HangfireServiceCollectionExtensions).Assembly;
        var hangfireHostedServices = services
            .Where(service => service.ServiceType == typeof(IHostedService) && IsDeclaredIn(service, hangfireServerAssembly))
            .ToList();
        hangfireHostedServices.ShouldNotBeEmpty();
        foreach (var hostedService in hangfireHostedServices)
        {
            services.Remove(hostedService);
        }
    }

    private static bool IsDeclaredIn(ServiceDescriptor service, System.Reflection.Assembly assembly) =>
        service.ImplementationType?.Assembly == assembly
        || service.ImplementationFactory?.Method.DeclaringType?.Assembly == assembly
        || service.ImplementationInstance?.GetType().Assembly == assembly;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting($"ConnectionStrings:{PersistenceServiceCollectionExtensions.ConnectionStringName}", connectionString);
        builder.UseSetting("Admin:Accounts:0:Email", AdminEmail);
        builder.UseSetting("Admin:Accounts:0:Password", AdminPassword);
        if (adminName is not null)
        {
            builder.UseSetting("Admin:Accounts:0:Name", adminName);
        }

        builder.ConfigureTestServices(services =>
        {
            RemoveHangfireServer(services);
            if (!usesHangfireJobQueue)
            {
                services.AddScoped(_ => SyncJobQueue);
            }

            services.AddScoped(_ => Substitute.For<ISupplierCatalogSource>());
        });
    }
}
