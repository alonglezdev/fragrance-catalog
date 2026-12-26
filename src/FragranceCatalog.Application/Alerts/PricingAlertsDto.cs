namespace FragranceCatalog.Application.Alerts;

/// <summary>Every alert of today, reviewed or not, and how many are still pending.</summary>
/// <param name="LowProfit">Perfumes earning less than the minimum, or losing money.</param>
/// <param name="CostChanges">Perfumes whose cost moved more than the alert percent in the last finished update.</param>
/// <param name="PendingCount">How many alerts no administrator has reviewed; the same number the navigation shows.</param>
/// <param name="MinProfit">Profit under which a perfume raises a low profit alert, so the panel can say the figure.</param>
/// <param name="CostChangeAlertPercent">Change of cost, in percent, above which a perfume raises a cost change alert.</param>
public sealed record PricingAlertsDto(
    IReadOnlyList<LowProfitAlertDto> LowProfit,
    IReadOnlyList<CostChangeAlertDto> CostChanges,
    int PendingCount,
    decimal MinProfit,
    int CostChangeAlertPercent);
