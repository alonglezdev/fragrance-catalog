using FragranceCatalog.Api.Common;
using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Pricing;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Pricing;

/// <summary>Price ranges, rules, preview and alerts under /api/admin/pricing. The pricing settings row lives with the other settings.</summary>
internal static class AdminPricingEndpoints
{
    public static RouteGroupBuilder MapAdminPricingEndpoints(this RouteGroupBuilder admin)
    {
        var pricing = admin.MapGroup("/pricing").WithTags("Admin pricing");
        pricing.MapGet("/", GetConfigurationAsync);
        pricing.MapPut("/ranges", ReplaceRangesAsync);
        pricing.MapPost("/rules", CreateRuleAsync);
        pricing.MapPut("/rules/{ruleId:guid}", UpdateRuleAsync);
        pricing.MapPost("/rules/{ruleId:guid}/activate", ActivateRuleAsync);
        pricing.MapPost("/rules/{ruleId:guid}/deactivate", DeactivateRuleAsync);
        pricing.MapPost("/preview", PreviewAsync);
        pricing.MapGet("/alerts", GetAlertsAsync);
        return admin;
    }

    private static async Task<Ok<PricingConfigurationDto>> GetConfigurationAsync(GetPricingConfiguration getConfiguration, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getConfiguration.ExecuteAsync(cancellationToken));

    private static async Task<Results<Ok<IReadOnlyList<PriceRangeDto>>, ProblemHttpResult>> ReplaceRangesAsync(
        IReadOnlyList<PriceRangeDefinition> ranges,
        ReplacePriceRanges replacePriceRanges,
        CancellationToken cancellationToken) =>
        (await replacePriceRanges.ExecuteAsync(ranges, cancellationToken)).ToOkResult();

    private static async Task<Results<Created<PricingRuleDto>, ProblemHttpResult>> CreateRuleAsync(
        NewPricingRule rule,
        CreatePricingRule createPricingRule,
        CancellationToken cancellationToken) =>
        (await createPricingRule.ExecuteAsync(rule, cancellationToken)).ToCreatedResult();

    private static async Task<Results<Ok<PricingRuleDto>, ProblemHttpResult>> UpdateRuleAsync(
        Guid ruleId,
        PricingRuleChangeRequest request,
        UpdatePricingRule updatePricingRule,
        CancellationToken cancellationToken) =>
        (await updatePricingRule.ExecuteAsync(request.ToChange(ruleId), cancellationToken)).ToOkResult();

    private static async Task<Results<Ok<PricingRuleDto>, ProblemHttpResult>> ActivateRuleAsync(
        Guid ruleId,
        SetPricingRuleActive setPricingRuleActive,
        CancellationToken cancellationToken) =>
        (await setPricingRuleActive.ExecuteAsync(ruleId, isActive: true, cancellationToken)).ToOkResult();

    private static async Task<Results<Ok<PricingRuleDto>, ProblemHttpResult>> DeactivateRuleAsync(
        Guid ruleId,
        SetPricingRuleActive setPricingRuleActive,
        CancellationToken cancellationToken) =>
        (await setPricingRuleActive.ExecuteAsync(ruleId, isActive: false, cancellationToken)).ToOkResult();

    private static async Task<Results<Ok<PricingPreviewDto>, ProblemHttpResult>> PreviewAsync(
        PreviewPricingChangeRequest request,
        PreviewPricingChange previewPricingChange,
        CancellationToken cancellationToken) =>
        (await previewPricingChange.ExecuteAsync(request, cancellationToken)).ToOkResult();

    private static async Task<Ok<PricingAlertsDto>> GetAlertsAsync(GetPricingAlerts getPricingAlerts, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getPricingAlerts.ExecuteAsync(cancellationToken));
}
