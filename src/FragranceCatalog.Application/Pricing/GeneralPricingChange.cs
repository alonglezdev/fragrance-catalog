using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

/// <summary>
/// The general profit as the panel edits it: the settings and, when the strategy works by cost, the table of ranges.
/// Saved together so prices never mix new settings with an old table. The preview receives the same two fields.
/// </summary>
/// <param name="Settings">The complete new settings.</param>
/// <param name="Ranges">The complete new table of ranges, or null to keep the current one.</param>
public sealed record GeneralPricingChange(PricingSettingsValues Settings, IReadOnlyCollection<PriceRangeDefinition>? Ranges = null);
