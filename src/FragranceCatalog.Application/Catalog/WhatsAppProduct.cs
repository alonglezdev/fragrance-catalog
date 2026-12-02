namespace FragranceCatalog.Application.Catalog;

/// <summary>What the WhatsApp message says about a product.</summary>
/// <param name="BrandName">Brand name.</param>
/// <param name="Name">Product name as the supplier writes it.</param>
/// <param name="SizeMl">Bottle size in milliliters, or null when unknown.</param>
public sealed record WhatsAppProduct(string BrandName, string Name, int? SizeMl);
