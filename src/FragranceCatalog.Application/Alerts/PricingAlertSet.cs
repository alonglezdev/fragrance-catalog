namespace FragranceCatalog.Application.Alerts;

/// <summary>Every alert of today, by kind, as the list, the counter of the panel and the summary all see them.</summary>
/// <param name="LowProfit">Perfumes earning less than the minimum, or losing money.</param>
/// <param name="CostChanges">Perfumes whose cost moved more than the alert percent in the last finished update.</param>
/// <param name="MinProfit">Profit under which a perfume raises a low profit alert, as configured in Precios.</param>
/// <param name="CostChangeAlertPercent">Change of cost, in percent, above which a perfume raises a cost change alert.</param>
public sealed record PricingAlertSet(
    IReadOnlyList<PricingAlert> LowProfit,
    IReadOnlyList<PricingAlert> CostChanges,
    decimal MinProfit,
    int CostChangeAlertPercent)
{
    /// <summary>Every alert, low profit first.</summary>
    public IEnumerable<PricingAlert> All => LowProfit.Concat(CostChanges);

    /// <summary>How many alerts no administrator has reviewed yet.</summary>
    public int PendingCount => All.Count(alert => alert.IsPending);
}
