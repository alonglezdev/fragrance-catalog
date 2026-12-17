using FragranceCatalog.Api.Common;
using FragranceCatalog.Application.Products;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Products;

/// <summary>Admin product list with cost and profit, and the visibility and featured switches, one by one or in batch, under /api/admin/products.</summary>
internal static class AdminProductEndpoints
{
    public static RouteGroupBuilder MapAdminProductEndpoints(this RouteGroupBuilder admin)
    {
        var products = admin.MapGroup("/products").WithTags("Admin products");
        products.MapGet("/", ListProductsAsync);
        products.MapPost("/{productId:guid}/hide", HideAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        products.MapPost("/{productId:guid}/show", ShowAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        products.MapPost("/{productId:guid}/feature", FeatureAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        products.MapPost("/{productId:guid}/unfeature", UnfeatureAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        products.MapPost("/batch", ChangeInBatchAsync).ProducesApiProblem(StatusCodes.Status400BadRequest, StatusCodes.Status404NotFound);
        return admin;
    }

    private static async Task<Ok<IReadOnlyList<AdminProductDto>>> ListProductsAsync(
        [AsParameters] AdminProductFilter filter,
        ListAdminProducts listAdminProducts,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await listAdminProducts.ExecuteAsync(filter, cancellationToken));

    private static async Task<Results<Ok<ProductBatchResultDto>, ProblemHttpResult>> ChangeInBatchAsync(
        ProductBatchRequest request,
        ChangeProductsInBatch changeProductsInBatch,
        CancellationToken cancellationToken) =>
        (await changeProductsInBatch.ExecuteAsync(request, cancellationToken)).ToOkResult();

    private static async Task<Results<NoContent, ProblemHttpResult>> HideAsync(
        Guid productId,
        SetProductVisibility setProductVisibility,
        CancellationToken cancellationToken) =>
        (await setProductVisibility.ExecuteAsync(productId, isHidden: true, cancellationToken)).ToNoContentResult();

    private static async Task<Results<NoContent, ProblemHttpResult>> ShowAsync(
        Guid productId,
        SetProductVisibility setProductVisibility,
        CancellationToken cancellationToken) =>
        (await setProductVisibility.ExecuteAsync(productId, isHidden: false, cancellationToken)).ToNoContentResult();

    private static async Task<Results<NoContent, ProblemHttpResult>> FeatureAsync(
        Guid productId,
        SetProductFeatured setProductFeatured,
        CancellationToken cancellationToken) =>
        (await setProductFeatured.ExecuteAsync(productId, isFeatured: true, cancellationToken)).ToNoContentResult();

    private static async Task<Results<NoContent, ProblemHttpResult>> UnfeatureAsync(
        Guid productId,
        SetProductFeatured setProductFeatured,
        CancellationToken cancellationToken) =>
        (await setProductFeatured.ExecuteAsync(productId, isFeatured: false, cancellationToken)).ToNoContentResult();
}
