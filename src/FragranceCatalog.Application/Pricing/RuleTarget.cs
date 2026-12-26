using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Pricing;

/// <summary>What an exception covers, as the panel names it: a brand by its name, or a perfume with what tells it apart from others.</summary>
/// <param name="Name">Brand name, or the name customers see of the perfume.</param>
/// <param name="SizeMl">Bottle size of the perfume; null for a brand or when unknown.</param>
/// <param name="Gender">Audience of the perfume; null for a brand.</param>
/// <param name="PieceCount">Number of pieces when the perfume is a gift set; null for a single bottle or a brand.</param>
public sealed record RuleTarget(string Name, int? SizeMl = null, Gender? Gender = null, int? PieceCount = null);
