using FragranceCatalog.Api.Common;
using FragranceCatalog.Application.Catalog;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Catalog;

/// <summary>Public catalog under /api/catalog. Anyone can read it, and it only returns public DTOs: never cost, profit, rules or supplier data.</summary>
internal static class CatalogEndpoints
{
    public static IEndpointRouteBuilder MapCatalogEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var catalog = endpoints.MapGroup("/api/catalog").WithTags("Catalog").AllowAnonymous();
        catalog.MapGet("/products", SearchProductsAsync).ProducesApiProblem(StatusCodes.Status400BadRequest);
        catalog.MapGet("/products/featured", ListFeaturedProductsAsync);
        catalog.MapGet("/products/new", ListNewArrivalsAsync);
        catalog.MapGet("/products/{slug}", GetProductAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        catalog.MapGet("/products/{slug}/related", ListRelatedProductsAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        catalog.MapGet("/brands", ListBrandsAsync);
        catalog.MapGet("/brands/popular", ListPopularBrandsAsync);
        catalog.MapGet("/store", GetStoreInfoAsync);
        return endpoints;
    }

    private static async Task<Results<Ok<CatalogPageDto>, ProblemHttpResult>> SearchProductsAsync(
        [AsParameters] SearchCatalogRequest request,
        SearchCatalog searchCatalog,
        CancellationToken cancellationToken) =>
        (await searchCatalog.ExecuteAsync(request, cancellationToken)).ToOkResult();

    private static async Task<Ok<IReadOnlyList<CatalogProductDto>>> ListFeaturedProductsAsync(
        ListFeaturedProducts listFeaturedProducts,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await listFeaturedProducts.ExecuteAsync(cancellationToken));

    private static async Task<Ok<IReadOnlyList<CatalogProductDto>>> ListNewArrivalsAsync(
        ListNewArrivals listNewArrivals,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await listNewArrivals.ExecuteAsync(cancellationToken));

    private static async Task<Ok<IReadOnlyList<PopularBrandDto>>> ListPopularBrandsAsync(
        ListPopularBrands listPopularBrands,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await listPopularBrands.ExecuteAsync(cancellationToken));

    private static async Task<Results<Ok<CatalogProductDetailDto>, ProblemHttpResult>> GetProductAsync(
        string slug,
        GetProductBySlug getProductBySlug,
        CancellationToken cancellationToken) =>
        (await getProductBySlug.ExecuteAsync(slug, cancellationToken)).ToOkResult();

    private static async Task<Results<Ok<IReadOnlyList<CatalogProductDto>>, ProblemHttpResult>> ListRelatedProductsAsync(
        string slug,
        ListRelatedProducts listRelatedProducts,
        CancellationToken cancellationToken) =>
        (await listRelatedProducts.ExecuteAsync(slug, cancellationToken)).ToOkResult();

    private static async Task<Ok<IReadOnlyList<CatalogBrandDto>>> ListBrandsAsync(ListBrands listBrands, CancellationToken cancellationToken) =>
        TypedResults.Ok(await listBrands.ExecuteAsync(cancellationToken));

    private static async Task<Ok<StoreInfoDto>> GetStoreInfoAsync(GetStoreInfo getStoreInfo, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getStoreInfo.ExecuteAsync(cancellationToken));
}
