using FragranceCatalog.Application.Products;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Products;

/// <summary>Every brand with its identifier under /api/admin/brands, for brand pricing rules and the product filters of the panel.</summary>
internal static class AdminBrandEndpoints
{
    public static RouteGroupBuilder MapAdminBrandEndpoints(this RouteGroupBuilder admin)
    {
        admin.MapGroup("/brands").WithTags("Admin brands").MapGet("/", ListBrandsAsync);
        return admin;
    }

    private static async Task<Ok<IReadOnlyList<AdminBrandDto>>> ListBrandsAsync(ListAdminBrands listAdminBrands, CancellationToken cancellationToken) =>
        TypedResults.Ok(await listAdminBrands.ExecuteAsync(cancellationToken));
}
