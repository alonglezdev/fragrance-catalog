using FragranceCatalog.Domain.Products;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>
/// Search by words shared by the public catalog and the admin panel. Every word must appear in the product name or in
/// its brand name, in any order, ignoring case and accents, because customers type "carolina herrera 212" or "locion"
/// and the supplier writes "212 VIP Men" under Carolina Herrera or "Loción".
/// </summary>
internal static class ProductSearch
{
    public static IQueryable<Product> WhereNameOrBrandHasEveryWord(this IQueryable<Product> products, IQueryable<Brand> brands, string? search)
    {
        foreach (var pattern in LikePattern.ContainingEachWord(search))
        {
            products = products.Where(product =>
                EF.Functions.ILike(EF.Functions.Unaccent(product.Name), EF.Functions.Unaccent(pattern), LikePattern.Escape)
                || brands.Any(brand =>
                    brand.Id == product.BrandId
                    && EF.Functions.ILike(EF.Functions.Unaccent(brand.Name), EF.Functions.Unaccent(pattern), LikePattern.Escape)));
        }

        return products;
    }
}
