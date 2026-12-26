using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Pricing;

/// <summary>A pricing exception as the admin panel shows it.</summary>
/// <param name="Id">Identifier of the rule.</param>
/// <param name="Scope">Whether it targets a brand or a product.</param>
/// <param name="TargetId">Targeted brand or product.</param>
/// <param name="TargetName">Name of the targeted brand, or name customers see of the targeted product.</param>
/// <param name="TargetSizeMl">Bottle size of the targeted perfume; null for a brand or when unknown.</param>
/// <param name="TargetGender">Audience of the targeted perfume; null for a brand.</param>
/// <param name="TargetPieceCount">Number of pieces when the targeted perfume is a gift set; null for a single bottle or a brand.</param>
/// <param name="Action">How the cost becomes a price.</param>
/// <param name="Value">Amount, percentage or fixed price.</param>
/// <param name="StartsAt">Optional start.</param>
/// <param name="EndsAt">Optional end.</param>
/// <param name="ShowAsOffer">Whether customers see the rule as an offer.</param>
/// <param name="IsActive">Whether the administrator has it switched on.</param>
/// <param name="CreatedAt">Creation instant.</param>
/// <param name="Impact">What the exception does to profit; null when it is paused or expired, or when it was not calculated.</param>
public sealed record PricingRuleDto(
    Guid Id,
    PricingRuleScope Scope,
    Guid TargetId,
    string TargetName,
    int? TargetSizeMl,
    Gender? TargetGender,
    int? TargetPieceCount,
    PriceAction Action,
    decimal Value,
    DateTimeOffset? StartsAt,
    DateTimeOffset? EndsAt,
    bool ShowAsOffer,
    bool IsActive,
    DateTimeOffset CreatedAt,
    PricingRuleImpactDto? Impact = null)
{
    /// <summary>Copies the rule entity and adds how the panel names what it targets.</summary>
    /// <param name="rule">The rule.</param>
    /// <param name="target">The targeted brand or product.</param>
    /// <param name="impact">What the exception does to profit, when it was calculated.</param>
    public static PricingRuleDto From(PricingRule rule, RuleTarget target, PricingRuleImpactDto? impact = null)
    {
        ArgumentNullException.ThrowIfNull(rule);
        ArgumentNullException.ThrowIfNull(target);

        return new PricingRuleDto(
            rule.Id,
            rule.Scope,
            rule.TargetId,
            target.Name,
            target.SizeMl,
            target.Gender,
            target.PieceCount,
            rule.Action,
            rule.Value,
            rule.StartsAt,
            rule.EndsAt,
            rule.ShowAsOffer,
            rule.IsActive,
            rule.CreatedAt,
            impact);
    }
}
