using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Api.Pricing;

/// <summary>Body of the request that edits a rule; the rule comes from the URL and its target cannot change.</summary>
/// <param name="Action">How the cost becomes a price.</param>
/// <param name="Value">Amount, percentage or fixed price.</param>
/// <param name="StartsAt">Optional start, UTC.</param>
/// <param name="EndsAt">Optional end, UTC.</param>
/// <param name="ShowAsOffer">Whether customers see the rule as an offer, with the price without it crossed out.</param>
public sealed record PricingRuleChangeRequest(PriceAction Action, decimal Value, DateTimeOffset? StartsAt, DateTimeOffset? EndsAt, bool ShowAsOffer = false)
{
    /// <summary>Combines the body with the rule of the URL.</summary>
    /// <param name="ruleId">Rule to change.</param>
    public PricingRuleChange ToChange(Guid ruleId) => new(ruleId, Action, Value, StartsAt, EndsAt, ShowAsOffer);
}
