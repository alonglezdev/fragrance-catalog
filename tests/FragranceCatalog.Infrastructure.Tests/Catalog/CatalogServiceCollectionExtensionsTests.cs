using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Infrastructure.Catalog;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Infrastructure.Tests.Catalog;

public sealed class CatalogServiceCollectionExtensionsTests
{
    [Theory]
    [InlineData(typeof(SearchCatalog))]
    [InlineData(typeof(GetProductBySlug))]
    [InlineData(typeof(ListBrands))]
    [InlineData(typeof(ListFeaturedProducts))]
    [InlineData(typeof(ListNewArrivals))]
    [InlineData(typeof(ListPopularBrands))]
    [InlineData(typeof(GetStoreInfo))]
    public void AddPublicCatalog_WithPersistence_ResolvesUseCase(Type useCaseType)
    {
        using var provider = CreateServices().AddPublicCatalog().BuildServiceProvider(validateScopes: true);
        using var scope = provider.CreateScope();

        var useCase = scope.ServiceProvider.GetRequiredService(useCaseType);

        useCase.ShouldNotBeNull();
    }

    [Fact]
    public void AddPublicCatalog_TogetherWithAdministration_KeepsOnePricingStorePerScope()
    {
        using var provider = CreateServices().AddPublicCatalog().AddAdministration().BuildServiceProvider(validateScopes: true);
        using var scope = provider.CreateScope();

        var reader = scope.ServiceProvider.GetRequiredService<IPricingReader>();
        var store = scope.ServiceProvider.GetRequiredService<IPricingStore>();

        reader.ShouldBeSameAs(store);
    }

    private static IServiceCollection CreateServices()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                [$"ConnectionStrings:{PersistenceServiceCollectionExtensions.ConnectionStringName}"] = "Host=localhost",
            })
            .Build();
        return new ServiceCollection().AddPersistence(configuration);
    }
}
