using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

/// <summary>Turns rules into what the panel shows, with the names of their targets read in a single query.</summary>
internal static class PricingRuleDtos
{
    public static async Task<IReadOnlyList<PricingRuleDto>> FromAsync(
        IPricingReader reader,
        IReadOnlyCollection<PricingRule> rules,
        CancellationToken cancellationToken,
        IReadOnlyDictionary<Guid, PricingRuleImpactDto>? impacts = null)
    {
        var targetNames = await reader.GetRuleTargetNamesAsync(rules, cancellationToken);
        return rules.Select(rule => PricingRuleDto.From(rule, targetNames[rule.TargetId], impacts?.GetValueOrDefault(rule.Id))).ToList();
    }

    public static async Task<PricingRuleDto> FromAsync(IPricingReader reader, PricingRule rule, CancellationToken cancellationToken)
    {
        var dtos = await FromAsync(reader, [rule], cancellationToken);
        return dtos[0];
    }
}
