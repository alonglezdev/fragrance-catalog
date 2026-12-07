namespace FragranceCatalog.Application.Pricing;

/// <summary>The general profit after saving it: the settings and the table of ranges now in use.</summary>
/// <param name="Settings">Saved settings.</param>
/// <param name="Ranges">Table of ranges in use, cheapest first.</param>
public sealed record GeneralPricingDto(PricingSettingsDto Settings, IReadOnlyList<PriceRangeDto> Ranges);
