using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>
/// Perfumes suggested on a product page: first those of the same olfactory family and audience (of its own brand first),
/// then those of the same brand, each group by name, never the product itself. The family is read from each description on every call, like the notes of the page.
/// </summary>
/// <param name="store">Catalog data.</param>
/// <param name="reader">Pricing configuration.</param>
/// <param name="timeProvider">Instant the prices are calculated for.</param>
public sealed class ListRelatedProducts(ICatalogStore store, IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>Most perfumes suggested on one page, enough for a row without pushing the page down.</summary>
    public const int MaxRelatedProducts = 8;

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

        var candidates = await store.ListRelatedCandidatesAsync(details.Product, cancellationToken);
        var related = ChooseRelated(details, candidates);
        var pricing = new CatalogPricing(
            await reader.GetConfigurationAsync(cancellationToken),
            await store.GetStoreSettingsAsync(cancellationToken),
            timeProvider.GetUtcNow());

        return Result.Success<IReadOnlyList<CatalogProductDto>>(
            related.Select(product => pricing.ToDto(product, pricing.QuoteOf(product))).ToList());
    }

    private static List<CatalogProductRecord> ChooseRelated(CatalogProductDetails details, IReadOnlyList<RelatedProductCandidate> candidates)
    {
        var product = details.Product;
        var familyKey = FamilyKeyOf(details.Description);
        var others = candidates.Where(candidate => candidate.Product.Id != product.Id).OrderBy(candidate => candidate.Product.Name, StringComparer.OrdinalIgnoreCase).ToList();

        IEnumerable<RelatedProductCandidate> sameFamily = familyKey is null
            ? []
            : others.Where(candidate => candidate.Product.Gender == product.Gender && FamilyKeyOf(candidate.Description) == familyKey)
                .OrderByDescending(candidate => candidate.Product.BrandId == product.BrandId);
        var sameBrand = others.Where(candidate => candidate.Product.BrandId == product.BrandId);

        return sameFamily.Concat(sameBrand)
            .Select(candidate => candidate.Product)
            .DistinctBy(candidate => candidate.Id)
            .Take(MaxRelatedProducts)
            .ToList();
    }

    private static string? FamilyKeyOf(string description) =>
        ProductFragranceNotes.FamilyKeyOf(ProductFragranceNotes.Of(description).Family);
}
