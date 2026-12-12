using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Catalog;

/// <summary>Public page of one product, with the olfactory family and notes read out of its description. A hidden, sold-out or discontinued product answers exactly like one that never existed.</summary>
/// <param name="store">Catalog data.</param>
/// <param name="reader">Pricing configuration.</param>
/// <param name="timeProvider">Instant the price is calculated for.</param>
public sealed class GetProductBySlug(ICatalogStore store, IPricingReader reader, TimeProvider timeProvider)
{
    /// <summary>Finds the product and calculates its price.</summary>
    /// <param name="slug">Public URL identifier as it came in the URL.</param>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<Result<CatalogProductDetailDto>> ExecuteAsync(string slug, CancellationToken cancellationToken)
    {
        var details = Slug.TryParse(slug, out var parsedSlug)
            ? await store.FindVisibleProductAsync(parsedSlug, cancellationToken)
            : null;
        if (details is null)
        {
            return Result.Failure<CatalogProductDetailDto>([CatalogErrors.ProductNotFoundFor(slug)]);
        }

        var configuration = await reader.GetConfigurationAsync(cancellationToken);
        var storeSettings = await store.GetStoreSettingsAsync(cancellationToken);
        var pricing = new CatalogPricing(configuration, storeSettings, timeProvider.GetUtcNow());
        return Result.Success(ToDto(details, pricing));
    }

    private static CatalogProductDetailDto ToDto(CatalogProductDetails details, CatalogPricing pricing)
    {
        var product = details.Product;
        var quote = pricing.QuoteOf(product);
        var notes = ProductFragranceNotes.Of(details.Description);
        var giftSet = ProductGiftSet.Of(product.Name, product.BrandName);

        return new CatalogProductDetailDto(
            product.Slug.Value,
            product.Name,
            ProductDisplayName.Of(product.Name, product.BrandName, product.SizeMl, product.Gender),
            product.BrandName,
            product.BrandSlug.Value,
            product.Gender,
            product.SizeMl,
            giftSet.IsGiftSet,
            giftSet.PieceCount,
            giftSet.Pieces,
            ProductDescription.Of(notes.Description, giftSet),
            notes.Family,
            notes.TopNotes,
            notes.HeartNotes,
            notes.BaseNotes,
            details.ImageUrls,
            quote.SalePrice,
            quote.CompareAtPrice,
            quote.CompareAtPrice is not null,
            pricing.WhatsAppUrlOf(product, quote.SalePrice));
    }
}
