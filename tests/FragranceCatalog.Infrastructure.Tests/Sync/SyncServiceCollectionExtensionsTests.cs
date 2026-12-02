using FragranceCatalog.Application.Sync;
using FragranceCatalog.Infrastructure.Persistence;
using FragranceCatalog.Infrastructure.Suppliers.Magna;
using FragranceCatalog.Infrastructure.Sync;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using NSubstitute;

namespace FragranceCatalog.Infrastructure.Tests.Sync;

public sealed class SyncServiceCollectionExtensionsTests
{
    [Theory]
    [InlineData(typeof(SyncSupplierCatalog))]
    [InlineData(typeof(CloseInterruptedSyncRuns))]
    [InlineData(typeof(StartManualSync))]
    [InlineData(typeof(ListSyncRuns))]
    [InlineData(typeof(GetSyncRun))]
    public void AddCatalogSync_WithPersistenceMagnaAndQueue_ResolvesUseCaseInsideScope(Type useCaseType)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                [$"ConnectionStrings:{PersistenceServiceCollectionExtensions.ConnectionStringName}"] = "Host=localhost",
            })
            .Build();
        var services = new ServiceCollection()
            .AddPersistence(configuration)
            .AddMagnaCatalogSource(configuration)
            .AddCatalogSync()
            .AddSingleton(Substitute.For<ISyncJobQueue>());
        using var provider = services.BuildServiceProvider(validateScopes: true);
        using var scope = provider.CreateScope();

        var useCase = scope.ServiceProvider.GetRequiredService(useCaseType);

        useCase.ShouldNotBeNull();
    }
}
