using FragranceCatalog.Application.Common;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Pricing;

/// <summary>
/// Shows what a pricing change would do without saving anything. Current and proposed prices both come from
/// <see cref="PriceCalculator"/>, so the preview matches the real price once the change is saved. A product changes when
/// its price or its crossed-out offer price would change, since customers see both.
/// The proposal is built on new objects: the loaded configuration is never modified.
/// </summary>
/// <param name="reader">Current pricing data.</param>
/// <param name="store">Checks a proposed rule the same way saving it would.</param>
/// <param name="timeProvider">Instant the prices are calculated for.</param>
public sealed class PreviewPricingChange(IPricingReader reader, IPricingStore store, TimeProvider timeProvider)
{
    /// <summary>Validates the proposal, reporting every problem together, and compares prices if there are none.</summary>
    /// <param name="request">The change to try out.</param>
    /// <param name="cancellationToken">Stops the operation.</param>
    public async Task<Result<PricingPreviewDto>> ExecuteAsync(PreviewPricingChangeRequest request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        var current = await reader.GetConfigurationAsync(cancellationToken);
        var errors = await FindErrorsAsync(request, current, cancellationToken);
        if (errors.Count > 0)
        {
            return Result.Failure<PricingPreviewDto>(errors);
        }

        var now = timeProvider.GetUtcNow();
        var proposed = BuildProposal(request, current, now);
        var products = await reader.GetProductCostsAsync(cancellationToken);
        var changes = products
            .Select(product => Compare(product, current, proposed, now))
            .Where(IsChanged)
            .ToList();
        var losses = changes.Where(change => change.ProposedProfit < 0).ToList();
        return Result.Success(new PricingPreviewDto(products.Count, changes.Count, changes, losses.Count, -losses.Sum(change => change.ProposedProfit)));
    }

    private static PricingPreviewItemDto Compare(ProductCost product, PricingConfiguration current, PricingConfiguration proposed, DateTimeOffset now)
    {
        var currentQuote = PriceCalculator.Calculate(product.Cost, product.BrandId, product.ProductId, current, now);
        var proposedQuote = PriceCalculator.Calculate(product.Cost, product.BrandId, product.ProductId, proposed, now);

        return new PricingPreviewItemDto(
            product.ProductId,
            product.Name,
            ProductDisplayName.Of(product.Name, product.BrandName, product.SizeMl, product.Gender),
            product.SizeMl,
            product.Gender,
            ProductGiftSet.Of(product.Name, product.BrandName).PieceCount,
            product.BrandName,
            product.Cost,
            currentQuote.SalePrice,
            proposedQuote.SalePrice,
            currentQuote.CompareAtPrice,
            proposedQuote.CompareAtPrice,
            proposedQuote.Profit,
            proposedQuote.IsLowProfit);
    }

    private static bool IsChanged(PricingPreviewItemDto item) =>
        item.CurrentPrice != item.ProposedPrice || item.CurrentCompareAtPrice != item.ProposedCompareAtPrice;

    private static PricingConfiguration BuildProposal(PreviewPricingChangeRequest request, PricingConfiguration current, DateTimeOffset now) => new(
        BuildSettings(request.Settings, current.Settings),
        BuildRanges(request.Ranges, current.Ranges),
        BuildRules(request, current.Rules, now));

    private static PricingSettings BuildSettings(PricingSettingsValues? values, PricingSettings currentSettings)
    {
        if (values is null)
        {
            return currentSettings;
        }

        var proposedSettings = PricingSettings.CreateDefault();
        values.ApplyTo(proposedSettings);
        return proposedSettings;
    }

    private static IReadOnlyList<PriceRange> BuildRanges(IReadOnlyCollection<PriceRangeDefinition>? definitions, IReadOnlyList<PriceRange> currentRanges) =>
        definitions is null
            ? currentRanges
            : PriceRangeTable.From(definitions);

    private static List<PricingRule> BuildRules(PreviewPricingChangeRequest request, IReadOnlyCollection<PricingRule> currentRules, DateTimeOffset now)
    {
        var rules = currentRules
            .Where(rule => rule.Id != request.RuleRemoval?.RuleId)
            .Select(rule => Propose(rule, request, now))
            .ToList();
        if (request.NewRule is { } rule)
        {
            rules.Add(PricingRule.ForTarget(rule.Scope, rule.TargetId, rule.Action, rule.Value, rule.StartsAt, rule.EndsAt, now, rule.ShowAsOffer));
        }

        return rules;
    }

    private static PricingRule Propose(PricingRule existingRule, PreviewPricingChangeRequest request, DateTimeOffset now)
    {
        var change = request.RuleChange?.RuleId == existingRule.Id ? request.RuleChange : null;
        var activation = request.RuleActivation?.RuleId == existingRule.Id ? request.RuleActivation : null;
        if (change is null && activation is null)
        {
            return existingRule;
        }

        var copy = CopyWithChange(existingRule, change, now);
        if (!(activation?.IsActive ?? existingRule.IsActive))
        {
            copy.Deactivate();
        }

        return copy;
    }

    private static PricingRule CopyWithChange(PricingRule existingRule, PricingRuleChange? change, DateTimeOffset now) =>
        change is null
            ? PricingRule.ForTarget(existingRule.Scope, existingRule.TargetId, existingRule.Action, existingRule.Value, existingRule.StartsAt, existingRule.EndsAt, now, existingRule.ShowAsOffer)
            : PricingRule.ForTarget(existingRule.Scope, existingRule.TargetId, change.Action, change.Value, change.StartsAt, change.EndsAt, now, change.ShowAsOffer);

    private async Task<List<Error>> FindErrorsAsync(PreviewPricingChangeRequest request, PricingConfiguration current, CancellationToken cancellationToken)
    {
        var errors = new List<Error>();
        if (request.Settings is { } settings)
        {
            errors.AddRange(PricingErrors.From(settings.Validate()));
        }

        if (request.Ranges is { } ranges)
        {
            errors.AddRange(PricingErrors.From(PriceRangeValidator.ValidateDefinitions(ranges)));
        }

        if (request.RuleChange is { } change)
        {
            errors.AddRange(FindRuleChangeErrors(change, current));
        }

        if (request.RuleActivation is { } activation)
        {
            var rule = current.Rules.SingleOrDefault(candidate => candidate.Id == activation.RuleId);
            errors.AddRange(await PricingRuleActivationChecks.FindErrorsAsync(store, rule, activation, cancellationToken));
        }

        if (request.RuleRemoval is { } removal && current.Rules.All(rule => rule.Id != removal.RuleId))
        {
            errors.Add(PricingErrors.RuleNotFound(removal.RuleId));
        }

        if (request.NewRule is { } newRule)
        {
            errors.AddRange(await NewPricingRuleChecks.FindErrorsAsync(store, newRule, cancellationToken));
        }

        return errors;
    }

    private static IEnumerable<Error> FindRuleChangeErrors(PricingRuleChange change, PricingConfiguration current)
    {
        var errors = PricingErrors.From(PricingRule.Validate(change.Action, change.Value, change.StartsAt, change.EndsAt));
        return current.Rules.Any(rule => rule.Id == change.RuleId)
            ? errors
            : errors.Append(PricingErrors.RuleNotFound(change.RuleId));
    }
}
