namespace FragranceCatalog.Application.Alerts;

/// <summary>Every alert of today, reviewed or not, and how many are still pending.</summary>
/// <param name="LowProfit">Perfumes earning less than the minimum, or losing money.</param>
/// <param name="CostChanges">Perfumes whose cost moved more than the alert percent in the last finished update.</param>
/// <param name="PendingCount">How many alerts no administrator has reviewed; the same number the navigation shows.</param>
public sealed record PricingAlertsDto(IReadOnlyList<LowProfitAlertDto> LowProfit, IReadOnlyList<CostChangeAlertDto> CostChanges, int PendingCount);
