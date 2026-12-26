namespace FragranceCatalog.Domain.Alerts;

/// <summary>Why a perfume asks for the owner's attention in the alerts of the panel.</summary>
public enum PricingAlertKind
{
    /// <summary>Its price leaves less profit than the minimum, or a loss.</summary>
    LowProfit,

    /// <summary>Its cost moved more than the alert percent in the last finished update.</summary>
    CostChange,
}
