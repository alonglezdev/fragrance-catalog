using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Tests.Pricing;

public sealed class PricingRuleImpactTests
{
    private static readonly DateTimeOffset _now = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);

    private readonly FakePricingStore _store = new();
    private readonly Guid _brandId = Guid.CreateVersion7();
    private readonly ProductCost _asad;
    private readonly ProductCost _yara;
    private readonly ProductCost _khamrah;

    public PricingRuleImpactTests()
    {
        _asad = new ProductCost(Guid.CreateVersion7(), "Asad", null, Gender.Unspecified, _brandId, "Lattafa", 775m);
        _yara = new ProductCost(Guid.CreateVersion7(), "Yara", null, Gender.Unspecified, _brandId, "Lattafa", 400m);
        _khamrah = new ProductCost(Guid.CreateVersion7(), "Khamrah", null, Gender.Unspecified, _brandId, "Lattafa", 950m);
        _store.Products.AddRange([_asad, _yara, _khamrah]);
    }

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_ProductRuleBelowCost_ReportsTheLossOfThatPerfume()
    {
        var rule = ProductRule(_asad, 500m);

        var impact = await ImpactOfAsync(rule);

        impact.ShouldBe(new PricingRuleImpactDto(IsScheduled: false, ProductCount: 1, LossCount: 1, TotalLoss: 275m, LowProfitCount: 0));
    }

    [Fact]
    public async Task ExecuteAsync_BrandRule_CountsLossesAndLowProfitSeparately()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 850m, null, null, _now);

        var impact = await ImpactOfAsync(rule);

        impact.ShouldBe(new PricingRuleImpactDto(IsScheduled: false, ProductCount: 3, LossCount: 1, TotalLoss: 100m, LowProfitCount: 1));
    }

    [Fact]
    public async Task ExecuteAsync_NewerProductRuleOverridesBrandRule_LeavesThatPerfumeOutOfTheBrandRule()
    {
        var brandRule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 850m, null, null, _now.AddDays(-1));
        _store.Rules.Add(ProductRule(_khamrah, 1500m));

        var impact = await ImpactOfAsync(brandRule);

        impact.ProductCount.ShouldBe(2);
        impact.LossCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_ScheduledRule_SaysWhatHappensWhenItStarts()
    {
        var rule = PricingRule.ForProduct(_asad.ProductId, PriceAction.FixedPrice, 500m, _now.AddDays(3), null, _now);

        var impact = await ImpactOfAsync(rule);

        impact.ShouldBe(new PricingRuleImpactDto(IsScheduled: true, ProductCount: 1, LossCount: 1, TotalLoss: 275m, LowProfitCount: 0));
    }

    [Fact]
    public async Task ExecuteAsync_PausedRule_HasNoImpact()
    {
        var rule = ProductRule(_asad, 500m);
        rule.Deactivate();
        _store.Rules.Add(rule);

        var configuration = await CreateUseCase().ExecuteAsync(Token);

        configuration.Rules.ShouldHaveSingleItem().Impact.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_ExpiredRule_HasNoImpact()
    {
        _store.Rules.Add(PricingRule.ForProduct(_asad.ProductId, PriceAction.FixedPrice, 500m, _now.AddDays(-5), _now.AddDays(-1), _now.AddDays(-6)));

        var configuration = await CreateUseCase().ExecuteAsync(Token);

        configuration.Rules.ShouldHaveSingleItem().Impact.ShouldBeNull();
    }

    private async Task<PricingRuleImpactDto> ImpactOfAsync(PricingRule rule)
    {
        _store.Rules.Add(rule);
        var configuration = await CreateUseCase().ExecuteAsync(Token);
        return configuration.Rules.Single(candidate => candidate.Id == rule.Id).Impact.ShouldNotBeNull();
    }

    private static PricingRule ProductRule(ProductCost product, decimal fixedPrice) =>
        PricingRule.ForProduct(product.ProductId, PriceAction.FixedPrice, fixedPrice, null, null, _now);

    private GetPricingConfiguration CreateUseCase() => new(_store, new FixedTimeProvider(_now));
}
