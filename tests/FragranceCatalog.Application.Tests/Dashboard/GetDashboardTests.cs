using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Dashboard;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Tests.Alerts;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Settings;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Tests.Dashboard;

public sealed class GetDashboardTests
{
    private static readonly DateTimeOffset _now = new(2026, 12, 17, 18, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset _midnightAfterSeventhDay = new(2026, 12, 24, 0, 0, 0, TimeSpan.FromHours(-6));

    private readonly FakePricingStore _pricing = new();
    private readonly FakePricingAlertStore _alerts = new();
    private readonly FakeSyncHistoryStore _history = new();
    private readonly FakeSettingsStore _settings = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_PerfumesSoldBelowCost_CountsThemAndListsTheBiggestLossesWithTheirException()
    {
        var losses = new[] { 50m, 300m, 120m, 10m }.Select(loss => AddPerfumeAtFixedPrice(1000m, 1000m - loss)).ToList();
        AddPerfumeAtFixedPrice(1000m, 1050m);

        var dashboard = await ExecuteAsync();

        dashboard.LossProducts.Count.ShouldBe(4);
        dashboard.LossProducts.Examples.Select(loss => loss.Profit).ShouldBe([-300m, -120m, -50m]);
        var biggest = dashboard.LossProducts.Examples[0];
        biggest.ProductId.ShouldBe(losses[1].Product.ProductId);
        biggest.Gender.ShouldBe(Gender.Unisex);
        biggest.AppliedRuleType.ShouldBe(AppliedRuleType.ProductRule);
        biggest.AppliedRuleId.ShouldBe(losses[1].Rule.Id);
    }

    [Fact]
    public async Task ExecuteAsync_ScheduledExceptionBelowCost_ReportsHowManyPerfumesItWillSellAtALoss()
    {
        var brandId = Guid.CreateVersion7();
        var first = AddProduct(1000m, brandId);
        AddProduct(1200m, brandId);
        var coveredByOwnException = AddProduct(1500m, brandId);
        _pricing.Rules.Add(PricingRule.ForProduct(coveredByOwnException.ProductId, PriceAction.FixedPrice, 2000m, null, null, _now));
        var offer = PricingRule.ForBrand(brandId, PriceAction.FixedPrice, 900m, _now.AddDays(3), _now.AddDays(10), _now);
        _pricing.Rules.Add(offer);
        _pricing.Targets[brandId] = new RuleTarget("Lattafa");
        _pricing.Rules.Add(PricingRule.ForProduct(first.ProductId, PriceAction.FixedPrice, 1500m, _now.AddDays(2), null, _now));

        var dashboard = await ExecuteAsync();

        var scheduled = dashboard.ScheduledLossExceptions.ShouldHaveSingleItem();
        scheduled.RuleId.ShouldBe(offer.Id);
        scheduled.TargetName.ShouldBe("Lattafa");
        scheduled.TargetSizeMl.ShouldBeNull();
        scheduled.TargetGender.ShouldBeNull();
        scheduled.StartsAt.ShouldBe(_now.AddDays(3));
        scheduled.LossProductCount.ShouldBe(1);
    }

    [Fact]
    public async Task ExecuteAsync_ScheduledExceptionThatIsPaused_IsLeftOut()
    {
        var product = AddProduct(1000m, Guid.CreateVersion7());
        var paused = PricingRule.ForProduct(product.ProductId, PriceAction.FixedPrice, 500m, _now.AddDays(1), null, _now);
        paused.Deactivate();
        _pricing.Rules.Add(paused);

        var dashboard = await ExecuteAsync();

        dashboard.ScheduledLossExceptions.ShouldBeEmpty();
    }

    [Fact]
    public async Task ExecuteAsync_ExceptionsEnding_CountsTheOnesInEffectThatStopWithinSevenDaysInMexicoCity()
    {
        var endsLastDay = AddExceptionEndingAt(_midnightAfterSeventhDay);
        var endsTomorrow = AddExceptionEndingAt(_now.AddDays(1));
        AddExceptionEndingAt(_midnightAfterSeventhDay.AddDays(1));
        var paused = AddExceptionEndingAt(_now.AddDays(2));
        paused.Deactivate();
        _pricing.Rules.Add(PricingRule.ForBrand(Guid.CreateVersion7(), PriceAction.AddPercent, 10m, _now.AddDays(1), _now.AddDays(3), _now));

        var dashboard = await ExecuteAsync();

        dashboard.EndingExceptions.Count.ShouldBe(2);
        dashboard.EndingExceptions.Examples.Select(ending => ending.RuleId).ShouldBe([endsTomorrow.Id, endsLastDay.Id]);
    }

    [Fact]
    public async Task ExecuteAsync_ExceptionOfAPerfumeEnding_TellsItsSizeGenderAndPieces()
    {
        var product = AddProduct(1000m, Guid.CreateVersion7());
        _pricing.Rules.Add(PricingRule.ForProduct(product.ProductId, PriceAction.AddAmount, 300m, null, _now.AddDays(2), _now));
        _pricing.Targets[product.ProductId] = new RuleTarget("Eros EDT", 100, Gender.Women, 3);

        var dashboard = await ExecuteAsync();

        var ending = dashboard.EndingExceptions.Examples.ShouldHaveSingleItem();
        ending.TargetName.ShouldBe("Eros EDT");
        ending.TargetSizeMl.ShouldBe(100);
        ending.TargetGender.ShouldBe(Gender.Women);
        ending.TargetPieceCount.ShouldBe(3);
    }

    [Fact]
    public async Task ExecuteAsync_PendingAlerts_CountsAllButListsOnlyPerfumesNotShownAsLosses()
    {
        var loss = AddPerfumeAtFixedPrice(1000m, 900m);
        _alerts.CostChanges.Add(new CostChange(loss.Product.ProductId, loss.Product.Name, loss.Product.BrandId, "Lattafa", 100, Gender.Men, 700m, 1000m));
        var change = GetPricingAlertsTests.ChangeOf(1000m, 1300m);
        _alerts.CostChanges.Add(change);
        var reviewed = GetPricingAlertsTests.ChangeOf(1000m, 700m);
        _alerts.CostChanges.Add(reviewed);
        _alerts.Reviews.Add(AlertReview.Create(reviewed.ProductId, PricingAlertKind.CostChange, PricingAlertFingerprint.OfCostChange(1000m, 700m), "Nelly", _now));

        var dashboard = await ExecuteAsync();
        var counter = await new CountPendingAlerts(Finder()).ExecuteAsync(Token);

        dashboard.UnreviewedAlerts.Count.ShouldBe(3);
        dashboard.UnreviewedAlerts.Count.ShouldBe(counter.PendingCount);
        var example = dashboard.UnreviewedAlerts.Examples.ShouldHaveSingleItem();
        example.ProductId.ShouldBe(change.ProductId);
        example.Kind.ShouldBe(PricingAlertKind.CostChange);
        example.ChangePercent.ShouldBe(30m);
        example.Name.ShouldBe(change.Name);
        example.Gender.ShouldBe(change.Gender);
        example.AppliedRuleType.ShouldBe(AppliedRuleType.BaseRange);
        example.AppliedRuleId.ShouldBeNull();
        dashboard.UnreviewedAlerts.RemainingCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_MoreAlertsThanExamples_CountsAsRemainingOnlyTheOnesShownNowhere()
    {
        var losses = new[] { 50m, 300m, 120m, 10m }.Select(loss => AddPerfumeAtFixedPrice(1000m, 1000m - loss)).ToList();
        var changes = Enumerable.Range(0, 5).Select(step => GetPricingAlertsTests.ChangeOf(1000m, 1300m + step)).ToList();
        _alerts.CostChanges.AddRange(changes);

        var dashboard = await ExecuteAsync();

        dashboard.UnreviewedAlerts.Count.ShouldBe(9);
        dashboard.UnreviewedAlerts.Examples.Count.ShouldBe(GetDashboard.ExampleCount);
        dashboard.UnreviewedAlerts.Examples.ShouldNotContain(example => losses.Take(3).Any(loss => loss.Product.ProductId == example.ProductId));
        dashboard.UnreviewedAlerts.RemainingCount.ShouldBe(3);
    }

    [Fact]
    public async Task ExecuteAsync_NothingPending_ReturnsEmptyCardsWithTheLatestRunAndSchedule()
    {
        _history.Runs.Add(SyncRun.Start(SyncTrigger.Scheduled, _now.AddDays(-2)));
        var latest = SyncRun.Start(SyncTrigger.Manual, _now.AddHours(-3));
        latest.Fail(SyncFailureReason.Interrupted, _now.AddHours(-2));
        _history.Runs.Add(latest);
        _settings.IsDailyJobAllowed = false;

        var dashboard = await ExecuteAsync();

        dashboard.LossProducts.Count.ShouldBe(0);
        dashboard.ScheduledLossExceptions.ShouldBeEmpty();
        dashboard.EndingExceptions.Count.ShouldBe(0);
        dashboard.UnreviewedAlerts.Count.ShouldBe(0);
        dashboard.LatestRun!.Id.ShouldBe(latest.Id);
        dashboard.LatestRun.FailureReason.ShouldBe(SyncFailureReason.Interrupted);
        dashboard.Schedule.IsDailySyncOn.ShouldBeFalse();
    }

    private (ProductCost Product, PricingRule Rule) AddPerfumeAtFixedPrice(decimal cost, decimal price)
    {
        var product = AddProduct(cost, Guid.CreateVersion7());
        var rule = PricingRule.ForProduct(product.ProductId, PriceAction.FixedPrice, price, null, null, _now);
        _pricing.Rules.Add(rule);
        return (product, rule);
    }

    private ProductCost AddProduct(decimal cost, Guid brandId)
    {
        var product = new ProductCost(Guid.CreateVersion7(), $"Perfume {_pricing.Products.Count}", null, Gender.Unspecified, brandId, "Lattafa", cost);
        _pricing.Products.Add(product);
        _alerts.Products.Add(new AlertProduct(product.ProductId, product.Name, brandId, product.BrandName, 100, Gender.Unisex, cost));
        return product;
    }

    private PricingRule AddExceptionEndingAt(DateTimeOffset endsAt)
    {
        var rule = PricingRule.ForBrand(Guid.CreateVersion7(), PriceAction.AddPercent, 10m, _now.AddDays(-5), endsAt, _now.AddDays(-5));
        _pricing.Rules.Add(rule);
        return rule;
    }

    private PricingAlertFinder Finder() => new(_pricing, _alerts, new FixedTimeProvider(_now));

    private Task<DashboardDto> ExecuteAsync() =>
        new GetDashboard(
            Finder(),
            _pricing,
            _history,
            new GetSyncSchedule(_settings, _settings, _history, new FixedTimeProvider(_now)),
            new FixedTimeProvider(_now)).ExecuteAsync(Token);
}
