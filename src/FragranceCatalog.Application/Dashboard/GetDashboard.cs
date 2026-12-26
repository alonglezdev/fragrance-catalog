using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>
/// The summary of the panel: what needs attention today, ordered by how urgent it is. Prices come from
/// <see cref="PriceCalculator"/> with the current rules, and the pending alerts from <see cref="PricingAlertFinder"/>, so the
/// summary never disagrees with Alertas, Productos or the counter of the navigation.
/// </summary>
/// <param name="alertFinder">Today's alerts and their reviews.</param>
/// <param name="reader">Pricing rules, costs and the names of what the rules cover.</param>
/// <param name="history">Sync history.</param>
/// <param name="getSyncSchedule">Whether the daily update runs and when.</param>
/// <param name="timeProvider">Today, for the exceptions that start or stop.</param>
public sealed class GetDashboard(
    PricingAlertFinder alertFinder,
    IPricingReader reader,
    ISyncHistoryStore history,
    GetSyncSchedule getSyncSchedule,
    TimeProvider timeProvider)
{
    /// <summary>How many examples each card of the summary lists before linking to the rest.</summary>
    public const int ExampleCount = 3;

    /// <summary>Days ahead, today included, in which an ending exception counts as ending soon.</summary>
    public const int EndingExceptionDays = 7;

    /// <summary>Reads everything the summary shows.</summary>
    /// <param name="cancellationToken">Cancels the queries.</param>
    public async Task<DashboardDto> ExecuteAsync(CancellationToken cancellationToken)
    {
        var alerts = await alertFinder.FindAsync(cancellationToken);
        var configuration = await reader.GetConfigurationAsync(cancellationToken);
        var products = await reader.GetProductCostsAsync(cancellationToken);
        var targets = await reader.GetRuleTargetsAsync(configuration.Rules, cancellationToken);
        var latestRuns = await history.ListRunsAsync(0, 1, cancellationToken);
        var schedule = await getSyncSchedule.ExecuteAsync(cancellationToken);
        var now = timeProvider.GetUtcNow();

        var lossProducts = LossProductsOf(alerts);
        return new DashboardDto(
            lossProducts,
            ScheduledLossExceptionsOf(configuration, products, targets, now),
            EndingExceptionsOf(configuration, targets, now),
            UnreviewedAlertsOf(alerts, lossProducts),
            latestRuns.Count > 0 ? SyncRunDto.From(latestRuns[0]) : null,
            schedule);
    }

    private static LossProductsDto LossProductsOf(PricingAlertSet alerts)
    {
        var losses = alerts.LowProfit
            .Where(alert => alert.Quote.Profit < 0)
            .OrderBy(alert => alert.Quote.Profit)
            .ThenBy(alert => alert.DisplayName, StringComparer.CurrentCulture)
            .ToList();
        var examples = losses
            .Take(ExampleCount)
            .Select(alert => new LossProductDto(
                alert.ProductId,
                alert.Name,
                alert.DisplayName,
                alert.SizeMl,
                alert.Gender,
                alert.PieceCount,
                alert.Quote.Profit,
                alert.Quote.AppliedRule.Type,
                alert.ExceptionId))
            .ToList();
        return new LossProductsDto(losses.Count, examples);
    }

    private static List<ScheduledLossExceptionDto> ScheduledLossExceptionsOf(
        PricingConfiguration configuration,
        IReadOnlyList<ProductCost> products,
        IReadOnlyDictionary<Guid, RuleTarget> targets,
        DateTimeOffset now) =>
        configuration.Rules
            .Where(rule => rule.IsActive && rule.StartsAt is { } startsAt && startsAt > now)
            .Select(rule => (Rule: rule, LossCount: CountLossesWhenStarted(rule, configuration, products)))
            .Where(scheduled => scheduled.LossCount > 0)
            .OrderBy(scheduled => scheduled.Rule.StartsAt)
            .Select(scheduled => (scheduled.Rule, scheduled.LossCount, Target: targets[scheduled.Rule.TargetId]))
            .Select(scheduled => new ScheduledLossExceptionDto(
                scheduled.Rule.Id,
                scheduled.Rule.Scope,
                scheduled.Target.Name,
                scheduled.Target.SizeMl,
                scheduled.Target.Gender,
                scheduled.Target.PieceCount,
                scheduled.Rule.StartsAt!.Value,
                scheduled.LossCount))
            .ToList();

    private static int CountLossesWhenStarted(PricingRule rule, PricingConfiguration configuration, IReadOnlyList<ProductCost> products)
    {
        var startsAt = rule.StartsAt!.Value;
        return products
            .Where(product => rule.TargetsProduct(product.ProductId) || rule.TargetsBrand(product.BrandId))
            .Select(product => PriceCalculator.Calculate(product.Cost, product.BrandId, product.ProductId, configuration, startsAt))
            .Count(quote => quote.AppliedRule.Id == rule.Id && quote.Profit < 0);
    }

    private static EndingExceptionsDto EndingExceptionsOf(
        PricingConfiguration configuration,
        IReadOnlyDictionary<Guid, RuleTarget> targets,
        DateTimeOffset now)
    {
        var windowEnd = EndOfEndingWindow(now);
        var ending = configuration.Rules
            .Where(rule => rule.IsInEffectAt(now) && rule.EndsAt is { } endsAt && endsAt <= windowEnd)
            .OrderBy(rule => rule.EndsAt)
            .ToList();
        var examples = ending
            .Take(ExampleCount)
            .Select(rule => (Rule: rule, Target: targets[rule.TargetId]))
            .Select(ending => new EndingExceptionDto(
                ending.Rule.Id,
                ending.Rule.Scope,
                ending.Target.Name,
                ending.Target.SizeMl,
                ending.Target.Gender,
                ending.Target.PieceCount,
                ending.Rule.EndsAt!.Value))
            .ToList();
        return new EndingExceptionsDto(ending.Count, examples);
    }

    private static DateTimeOffset EndOfEndingWindow(DateTimeOffset now)
    {
        var timeZone = TimeZoneInfo.FindSystemTimeZoneById(SyncSettings.TimeZoneId);
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(now, timeZone).DateTime);
        var dayAfterWindow = today.AddDays(EndingExceptionDays).ToDateTime(TimeOnly.MinValue);
        return new DateTimeOffset(dayAfterWindow, timeZone.GetUtcOffset(dayAfterWindow));
    }

    private static UnreviewedAlertsDto UnreviewedAlertsOf(PricingAlertSet alerts, LossProductsDto lossProducts)
    {
        var shownAsLoss = lossProducts.Examples.Select(loss => loss.ProductId).ToHashSet();
        var pending = alerts.All.Where(alert => alert.IsPending).ToList();
        var notShownAsLoss = pending.Where(alert => !shownAsLoss.Contains(alert.ProductId)).ToList();
        var examples = notShownAsLoss
            .Take(ExampleCount)
            .Select(alert => new UnreviewedAlertDto(
                alert.ProductId,
                alert.Kind,
                alert.Name,
                alert.DisplayName,
                alert.SizeMl,
                alert.Gender,
                alert.PieceCount,
                alert.Quote.Profit,
                alert.ChangePercent,
                alert.Quote.AppliedRule.Type,
                alert.ExceptionId))
            .ToList();
        return new UnreviewedAlertsDto(pending.Count, examples, notShownAsLoss.Count - examples.Count);
    }
}
