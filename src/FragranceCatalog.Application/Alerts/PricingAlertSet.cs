namespace FragranceCatalog.Application.Alerts;

/// <summary>Every alert of today, by kind, as the list, the counter of the panel and the summary all see them.</summary>
/// <param name="LowProfit">Perfumes earning less than the minimum, or losing money.</param>
/// <param name="CostChanges">Perfumes whose cost moved more than the alert percent in the last finished update.</param>
public sealed record PricingAlertSet(IReadOnlyList<PricingAlert> LowProfit, IReadOnlyList<PricingAlert> CostChanges)
{
    /// <summary>Every alert, low profit first.</summary>
    public IEnumerable<PricingAlert> All => LowProfit.Concat(CostChanges);

    /// <summary>How many alerts no administrator has reviewed yet.</summary>
    public int PendingCount => All.Count(alert => alert.IsPending);
}
