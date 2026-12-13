using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Infrastructure.Pricing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace FragranceCatalog.Infrastructure.Catalog;

/// <summary>Registers the public catalog use cases and their store.</summary>
public static class CatalogServiceCollectionExtensions
{
    /// <summary>Registers everything as scoped, one unit of work per request.</summary>
    /// <param name="services">Application services.</param>
    public static IServiceCollection AddPublicCatalog(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.TryAddScoped<PricingStore>();
        services.TryAddScoped<IPricingReader>(provider => provider.GetRequiredService<PricingStore>());
        return services
            .AddScoped<ICatalogStore, CatalogStore>()
            .AddScoped<SearchCatalog>()
            .AddScoped<ListRelatedProducts>()
            .AddScoped<GetProductBySlug>()
            .AddScoped<ListBrands>()
            .AddScoped<ListFeaturedProducts>()
            .AddScoped<ListNewArrivals>()
            .AddScoped<ListPopularBrands>()
            .AddScoped<GetStoreInfo>();
    }
}
