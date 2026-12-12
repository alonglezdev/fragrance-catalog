using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>
/// Perfumes suggested on a product page, never the product itself. First those of the same olfactory family and audience:
/// up to <see cref="MaxSameBrandInFamily"/> of its own brand, so the row is not one brand only, and then other brands.
/// When that does not reach <see cref="MaxRelatedProducts"/>, more of the same brand in the family, and then the same
/// brand in other families. Within each group the sale price closest to the product's comes first, then the name. The
/// family is read from each description on every call, like the notes of the page.
/// </summary>
/// <param name="store">Catalog data.</param>
/// <param name="reader">Pricing configuration.</param>
/// <param name="timeProvider">Instant the prices are calculated for.</param>
public sealed class ListRelatedProducts(ICatalogStore store, IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>Most perfumes suggested on one page, enough for a row without pushing the page down.</summary>
    public const int MaxRelatedProducts = 8;

    /// <summary>Most perfumes of the product's own brand among those of its family, before other brands of the family are suggested.</summary>
    public const int MaxSameBrandInFamily = 3;

    /// <summary>Finds the product and suggests up to <see cref="MaxRelatedProducts"/> visible perfumes with their price.</summary>
    /// <param name="slug">Public URL identifier of the product being viewed, as it came in the URL.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<Result<IReadOnlyList<CatalogProductDto>>> ExecuteAsync(string slug, CancellationToken cancellationToken)
    {
        var details = Slug.TryParse(slug, out var parsedSlug)
            ? await store.FindVisibleProductAsync(parsedSlug, cancellationToken)
            : null;
        if (details is null)
        {
            return Result.Failure<IReadOnlyList<CatalogProductDto>>([CatalogErrors.ProductNotFoundFor(slug)]);
        }

        var pricing = new CatalogPricing(
            await reader.GetConfigurationAsync(cancellationToken),
            await store.GetStoreSettingsAsync(cancellationToken),
            timeProvider.GetUtcNow());
        var candidates = await store.ListRelatedCandidatesAsync(details.Product, cancellationToken);
        var byClosestPrice = ByClosestPrice(details.Product, candidates, pricing);
        var related = ChooseRelated(details.Product, FamilyKeyOf(details.Description), byClosestPrice);

        return Result.Success<IReadOnlyList<CatalogProductDto>>(
            related.Select(candidate => pricing.ToDto(candidate.Product, candidate.Quote)).ToList());
    }

    private static List<PricedCandidate> ByClosestPrice(CatalogProductRecord viewed, IReadOnlyList<RelatedProductCandidate> candidates, CatalogPricing pricing)
    {
        var viewedPrice = pricing.QuoteOf(viewed).SalePrice;
        return candidates
            .Where(candidate => candidate.Product.Id != viewed.Id)
            .Select(candidate => new PricedCandidate(candidate.Product, FamilyKeyOf(candidate.Description), pricing.QuoteOf(candidate.Product)))
            .OrderBy(candidate => Math.Abs(candidate.Quote.SalePrice - viewedPrice))
            .ThenBy(candidate => candidate.Product.Name, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static IEnumerable<PricedCandidate> ChooseRelated(CatalogProductRecord viewed, string? familyKey, List<PricedCandidate> byClosestPrice)
    {
        var sameFamily = familyKey is null
            ? []
            : byClosestPrice.Where(candidate => candidate.Product.Gender == viewed.Gender && candidate.FamilyKey == familyKey).ToList();
        var sameBrandInFamily = sameFamily.Where(candidate => candidate.Product.BrandId == viewed.BrandId).ToList();
        var otherBrandsInFamily = sameFamily.Where(candidate => candidate.Product.BrandId != viewed.BrandId);
        var sameBrand = byClosestPrice.Where(candidate => candidate.Product.BrandId == viewed.BrandId);

        return sameBrandInFamily.Take(MaxSameBrandInFamily)
            .Concat(otherBrandsInFamily)
            .Concat(sameBrandInFamily.Skip(MaxSameBrandInFamily))
            .Concat(sameBrand)
            .DistinctBy(candidate => candidate.Product.Id)
            .Take(MaxRelatedProducts);
    }

    private static string? FamilyKeyOf(string description) =>
        ProductFragranceNotes.FamilyKeyOf(ProductFragranceNotes.Of(description).Family);

    private sealed record PricedCandidate(CatalogProductRecord Product, string? FamilyKey, PriceQuote Quote);
}
