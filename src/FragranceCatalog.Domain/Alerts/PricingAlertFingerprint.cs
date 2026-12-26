using System.Globalization;

namespace FragranceCatalog.Domain.Alerts;

/// <summary>
/// The data an alert was about when someone reviewed it. A review counts only while the alert still says the same:
/// a new profit or a new cost change brings the alert back as unreviewed.
/// </summary>
public static class PricingAlertFingerprint
{
    private const string AmountFormat = "0.00";

    /// <summary>Fingerprint of a low profit alert: the profit it showed.</summary>
    /// <param name="profit">Profit of the perfume when the alert was shown.</param>
    public static string OfLowProfit(decimal profit) => Amount(profit);

    /// <summary>Fingerprint of a cost change alert: the cost before and after the update.</summary>
    /// <param name="previousCost">Cost before the update.</param>
    /// <param name="currentCost">Cost after the update.</param>
    public static string OfCostChange(decimal previousCost, decimal currentCost) =>
        $"{Amount(previousCost)}>{Amount(currentCost)}";

    private static string Amount(decimal value) => value.ToString(AmountFormat, CultureInfo.InvariantCulture);
}
