using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Tests.Alerts;

public sealed class GetPricingAlertsTests
{
    private static readonly DateTimeOffset _now = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);

    private readonly FakePricingStore _pricing = new();
    private readonly FakePricingAlertStore _alerts = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_GiftSet_TellsItsPiecesBesideTheSize()
    {
        var giftSet = ProductOf("Asad Estuche 3 Piezas Caballero EDP 100ml + Desodorante 150ml + Miniatura 10ml", 775m);
        _alerts.Products.AddRange([giftSet, ProductOf("Asad EDP 100ml", 775m)]);
        _pricing.Rules.AddRange(_alerts.Products.Select(product => PricingRule.ForProduct(product.ProductId, PriceAction.FixedPrice, 800m, null, null, _now)));

        var alerts = await ExecuteAsync();

        alerts.LowProfit.Select(alert => (alert.DisplayName, alert.SizeMl, alert.PieceCount)).ShouldBe([("Asad EDP", 100, 3), ("Asad EDP", 100, null)]);
    }

    [Fact]
    public async Task ExecuteAsync_ProfitBelowMinimum_RaisesLowProfitAlertWithTheExceptionThatSetsIt()
    {
        var lowProfit = ProductOf("Asad EDP 100ml", 775m);
        _alerts.Products.AddRange([lowProfit, ProductOf("Sauvage", 2500m)]);
        var exception = PricingRule.ForProduct(lowProfit.ProductId, PriceAction.FixedPrice, 800m, null, null, _now);
        _pricing.Rules.Add(exception);

        var alerts = await ExecuteAsync();

        var alert = alerts.LowProfit.ShouldHaveSingleItem();
        alert.ProductId.ShouldBe(lowProfit.ProductId);
        alert.DisplayName.ShouldBe("Asad EDP");
        alert.SizeMl.ShouldBe(100);
        alert.Gender.ShouldBe(Gender.Unisex);
        alert.SalePrice.ShouldBe(800m);
        alert.Profit.ShouldBe(25m);
        alert.AppliedRuleType.ShouldBe(AppliedRuleType.ProductRule);
        alert.AppliedRuleId.ShouldBe(exception.Id);
        alert.Review.ShouldBeNull();
        alerts.PendingCount.ShouldBe(1);
    }

    [Fact]
    public async Task ExecuteAsync_ProfitExactlyAtMinimum_RaisesNoAlert()
    {
        var product = ProductOf("Asad", 700m);
        _alerts.Products.Add(product);
        _pricing.Rules.Add(PricingRule.ForProduct(product.ProductId, PriceAction.FixedPrice, 800m, null, null, _now));

        var alerts = await ExecuteAsync();

        alerts.LowProfit.ShouldBeEmpty();
    }

    [Theory]
    [InlineData(1000, 1160, 16)]
    [InlineData(1000, 840, -16)]
    public async Task ExecuteAsync_CostMovedMoreThanPercent_RaisesAlertWithSignedChange(int previousCost, int currentCost, int expectedPercent)
    {
        _alerts.CostChanges.Add(ChangeOf(previousCost, currentCost));

        var alerts = await ExecuteAsync();

        alerts.CostChanges.ShouldHaveSingleItem().ChangePercent.ShouldBe(expectedPercent);
    }

    [Theory]
    [InlineData(1000, 1150)]
    [InlineData(1000, 850)]
    [InlineData(1000, 1000)]
    public async Task ExecuteAsync_CostMovedUpToPercent_RaisesNoAlert(int previousCost, int currentCost)
    {
        _alerts.CostChanges.Add(ChangeOf(previousCost, currentCost));

        var alerts = await ExecuteAsync();

        alerts.CostChanges.ShouldBeEmpty();
    }

    [Fact]
    public async Task ExecuteAsync_ThresholdChanged_UsesConfiguredPercent()
    {
        _pricing.Settings.Update(BaseStrategy.Ranges, 10m, RoundingMode.None, 100m, 5);
        _alerts.CostChanges.Add(ChangeOf(1000m, 1060m));

        var alerts = await ExecuteAsync();

        alerts.CostChanges.ShouldHaveSingleItem();
    }

    [Fact]
    public async Task ExecuteAsync_AnySettings_ReportsTheThresholdsTheAlertsUse()
    {
        _pricing.Settings.Update(BaseStrategy.Ranges, 10m, RoundingMode.None, 150m, 8);

        var alerts = await ExecuteAsync();

        alerts.MinProfit.ShouldBe(150m);
        alerts.CostChangeAlertPercent.ShouldBe(8);
    }

    [Fact]
    public async Task ExecuteAsync_FractionalChange_ComparesExactValueAndRoundsForDisplay()
    {
        _alerts.CostChanges.Add(ChangeOf(3000m, 3450.30m));

        var alerts = await ExecuteAsync();

        alerts.CostChanges.ShouldHaveSingleItem().ChangePercent.ShouldBe(15.01m);
    }

    [Fact]
    public async Task ExecuteAsync_CostChanged_PricesTheNewCostWithTheCurrentRules()
    {
        var change = ChangeOf(1000m, 1200m);
        _alerts.CostChanges.Add(change);
        var brandException = PricingRule.ForBrand(change.BrandId, PriceAction.FixedPrice, 1100m, null, null, _now);
        _pricing.Rules.Add(brandException);

        var alert = (await ExecuteAsync()).CostChanges.ShouldHaveSingleItem();

        alert.CurrentCost.ShouldBe(1200m);
        alert.Gender.ShouldBe(Gender.Men);
        alert.SalePrice.ShouldBe(1100m);
        alert.Profit.ShouldBe(-100m);
        alert.IsLowProfit.ShouldBeTrue();
        alert.AppliedRuleType.ShouldBe(AppliedRuleType.BrandRule);
        alert.AppliedRuleId.ShouldBe(brandException.Id);
    }

    [Fact]
    public async Task ExecuteAsync_CostChangedUnderGeneralProfit_ReportsNoException()
    {
        _alerts.CostChanges.Add(ChangeOf(1000m, 1200m));

        var alert = (await ExecuteAsync()).CostChanges.ShouldHaveSingleItem();

        alert.AppliedRuleType.ShouldBeOneOf(AppliedRuleType.BaseRange, AppliedRuleType.BasePercent);
        alert.AppliedRuleId.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_ReviewOfTheSameData_ShowsWhoReviewedAndStopsCounting()
    {
        var change = ChangeOf(1000m, 1200m);
        _alerts.CostChanges.Add(change);
        _alerts.Reviews.Add(AlertReview.Create(change.ProductId, PricingAlertKind.CostChange, PricingAlertFingerprint.OfCostChange(1000m, 1200m), "Nelly", _now));

        var alerts = await ExecuteAsync();

        alerts.CostChanges.ShouldHaveSingleItem().Review.ShouldBe(new AlertReviewDto("Nelly", _now));
        alerts.PendingCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_ReviewedCostChangedAgain_BringsTheAlertBack()
    {
        var change = ChangeOf(1200m, 1500m);
        _alerts.CostChanges.Add(change);
        _alerts.Reviews.Add(AlertReview.Create(change.ProductId, PricingAlertKind.CostChange, PricingAlertFingerprint.OfCostChange(1000m, 1200m), "Nelly", _now));

        var alerts = await ExecuteAsync();

        alerts.CostChanges.ShouldHaveSingleItem().Review.ShouldBeNull();
        alerts.PendingCount.ShouldBe(1);
    }

    [Fact]
    public async Task ExecuteAsync_ReviewOfTheOtherKind_DoesNotCoverTheAlert()
    {
        var product = ProductOf("Asad", 775m);
        _alerts.Products.Add(product);
        _pricing.Rules.Add(PricingRule.ForProduct(product.ProductId, PriceAction.FixedPrice, 800m, null, null, _now));
        _alerts.Reviews.Add(AlertReview.Create(product.ProductId, PricingAlertKind.CostChange, PricingAlertFingerprint.OfLowProfit(25m), "Nelly", _now));

        var alerts = await ExecuteAsync();

        alerts.LowProfit.ShouldHaveSingleItem().Review.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_SameAlerts_CountsTheSameAsTheCounter()
    {
        _alerts.CostChanges.AddRange([ChangeOf(1000m, 1300m), ChangeOf(1000m, 700m)]);

        var alerts = await ExecuteAsync();
        var count = await new CountPendingAlerts(Finder()).ExecuteAsync(Token);

        count.PendingCount.ShouldBe(alerts.PendingCount);
        count.PendingCount.ShouldBe(2);
    }

    internal static AlertProduct ProductOf(string name, decimal cost) =>
        new(Guid.CreateVersion7(), name, Guid.CreateVersion7(), "Lattafa", 100, Gender.Unisex, cost);

    internal static CostChange ChangeOf(decimal previousCost, decimal currentCost) =>
        new(Guid.CreateVersion7(), "Asad", Guid.CreateVersion7(), "Lattafa", 100, Gender.Men, previousCost, currentCost);

    private PricingAlertFinder Finder() => new(_pricing, _alerts, new FixedTimeProvider(_now));

    private Task<PricingAlertsDto> ExecuteAsync() => new GetPricingAlerts(Finder()).ExecuteAsync(Token);
}
