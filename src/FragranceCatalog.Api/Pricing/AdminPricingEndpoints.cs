using System.Security.Claims;
using FragranceCatalog.Api.Authentication;
using FragranceCatalog.Api.Common;
using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Pricing;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace FragranceCatalog.Api.Pricing;

/// <summary>
/// Price ranges, rules, preview and alerts under /api/admin/pricing. The pricing settings row lives with the other settings,
/// and /general saves it together with the ranges.
/// </summary>
internal static class AdminPricingEndpoints
{
    public static RouteGroupBuilder MapAdminPricingEndpoints(this RouteGroupBuilder admin)
    {
        var pricing = admin.MapGroup("/pricing").WithTags("Admin pricing");
        pricing.MapGet("/", GetConfigurationAsync);
        pricing.MapPut("/ranges", ReplaceRangesAsync).ProducesApiProblem(StatusCodes.Status400BadRequest);
        pricing.MapPut("/general", UpdateGeneralAsync).ProducesApiProblem(StatusCodes.Status400BadRequest);
        pricing.MapPost("/rules", CreateRuleAsync).ProducesApiProblem(StatusCodes.Status400BadRequest, StatusCodes.Status404NotFound, StatusCodes.Status409Conflict);
        pricing.MapPut("/rules/{ruleId:guid}", UpdateRuleAsync).ProducesApiProblem(StatusCodes.Status400BadRequest, StatusCodes.Status404NotFound, StatusCodes.Status409Conflict);
        pricing.MapDelete("/rules/{ruleId:guid}", DeleteRuleAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        pricing.MapPost("/rules/{ruleId:guid}/activate", ActivateRuleAsync).ProducesApiProblem(StatusCodes.Status404NotFound, StatusCodes.Status409Conflict);
        pricing.MapPost("/rules/{ruleId:guid}/deactivate", DeactivateRuleAsync).ProducesApiProblem(StatusCodes.Status404NotFound, StatusCodes.Status409Conflict);
        pricing.MapPost("/preview", PreviewAsync).ProducesApiProblem(StatusCodes.Status400BadRequest, StatusCodes.Status404NotFound, StatusCodes.Status409Conflict);
        pricing.MapGet("/alerts", GetAlertsAsync);
        pricing.MapGet("/alerts/count", CountPendingAlertsAsync);
        pricing.MapPost("/alerts/reviews", ReviewAlertsAsync).ProducesApiProblem(StatusCodes.Status400BadRequest, StatusCodes.Status401Unauthorized, StatusCodes.Status404NotFound);
        pricing.MapPost("/alerts/reviews/undo", UndoAlertReviewsAsync).ProducesApiProblem(StatusCodes.Status400BadRequest, StatusCodes.Status401Unauthorized);
        return admin;
    }

    private static async Task<Ok<PricingConfigurationDto>> GetConfigurationAsync(GetPricingConfiguration getConfiguration, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getConfiguration.ExecuteAsync(cancellationToken));

    private static async Task<Results<Ok<IReadOnlyList<PriceRangeDto>>, ProblemHttpResult>> ReplaceRangesAsync(
        IReadOnlyList<PriceRangeDefinition> ranges,
        ReplacePriceRanges replacePriceRanges,
        CancellationToken cancellationToken) =>
        (await replacePriceRanges.ExecuteAsync(ranges, cancellationToken)).ToOkResult();

    private static async Task<Results<Ok<GeneralPricingDto>, ProblemHttpResult>> UpdateGeneralAsync(
        GeneralPricingChange change,
        UpdateGeneralPricing updateGeneralPricing,
        CancellationToken cancellationToken) =>
        (await updateGeneralPricing.ExecuteAsync(change, cancellationToken)).ToOkResult();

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

    private static async Task<Results<NoContent, ProblemHttpResult>> DeleteRuleAsync(
        Guid ruleId,
        DeletePricingRule deletePricingRule,
        CancellationToken cancellationToken) =>
        (await deletePricingRule.ExecuteAsync(ruleId, cancellationToken)).ToNoContentResult();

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

    private static async Task<Ok<PendingAlertCountDto>> CountPendingAlertsAsync(CountPendingAlerts countPendingAlerts, CancellationToken cancellationToken) =>
        TypedResults.Ok(await countPendingAlerts.ExecuteAsync(cancellationToken));

    private static async Task<Results<Ok<PendingAlertCountDto>, ProblemHttpResult, UnauthorizedHttpResult>> ReviewAlertsAsync(
        AlertReviewRequest request,
        ClaimsPrincipal principal,
        UserManager<IdentityUser> userManager,
        ReviewPricingAlerts reviewPricingAlerts,
        CancellationToken cancellationToken)
    {
        if (await CurrentAdmin.FindAsync(principal, userManager) is not { } admin)
        {
            return TypedResults.Unauthorized();
        }

        var result = await reviewPricingAlerts.ExecuteAsync(request, admin.Name ?? admin.Email, cancellationToken);
        return result.IsSuccess ? TypedResults.Ok(result.Value) : result.Errors.ToProblem();
    }

    private static async Task<Results<Ok<PendingAlertCountDto>, ProblemHttpResult>> UndoAlertReviewsAsync(
        AlertReviewRequest request,
        UndoPricingAlertReviews undoPricingAlertReviews,
        CancellationToken cancellationToken) =>
        (await undoPricingAlertReviews.ExecuteAsync(request, cancellationToken)).ToOkResult();
}
