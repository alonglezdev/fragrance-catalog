using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Application.Catalog;

/// <summary>Turns stored products into public data: the only place where cost becomes price, so no public DTO ever needs the cost.</summary>
/// <param name="configuration">Current pricing configuration.</param>
/// <param name="storeSettings">WhatsApp number and message.</param>
/// <param name="now">Instant the prices are calculated for.</param>
internal sealed class CatalogPricing(PricingConfiguration configuration, StoreSettings storeSettings, DateTimeOffset now)
{
    public decimal PriceOf(CatalogProductRecord product) =>
        PriceCalculator.Calculate(product.Cost, product.BrandId, product.Id, configuration, now).SalePrice;

    public string? WhatsAppUrlOf(CatalogProductRecord product, decimal price) =>
        WhatsAppLinkBuilder.Build(storeSettings, new WhatsAppProduct(product.BrandName, product.Name, product.SizeMl), price);

    public CatalogProductDto ToDto(CatalogProductRecord product, decimal price) => new(
        product.Slug.Value,
        product.Name,
        product.BrandName,
        product.BrandSlug.Value,
        product.Gender,
        product.SizeMl,
        price,
        product.IsOnSale,
        product.MainImageUrl,
        WhatsAppUrlOf(product, price));
}
