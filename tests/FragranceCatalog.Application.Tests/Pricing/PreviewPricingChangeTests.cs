using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Tests.Pricing;

public sealed class PreviewPricingChangeTests
{
    private static readonly DateTimeOffset _now = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);

    private readonly FakePricingStore _store = new();
    private readonly Guid _brandId = Guid.CreateVersion7();
    private readonly ProductCost _cheapProduct;
    private readonly ProductCost _expensiveProduct;

    public PreviewPricingChangeTests()
    {
        _cheapProduct = new ProductCost(Guid.CreateVersion7(), "Asad", null, Gender.Unspecified, _brandId, "Lattafa", 775m);
        _expensiveProduct = new ProductCost(Guid.CreateVersion7(), "Sauvage", null, Gender.Unspecified, Guid.CreateVersion7(), "Dior", 2500m);
        _store.Products.AddRange([_cheapProduct, _expensiveProduct]);
        _store.ExistingTargets.Add(_brandId);
    }

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_ProposedSettings_ReturnsCurrentAndProposedPrices()
    {
        var request = new PreviewPricingChangeRequest(Settings: new PricingSettingsValues(BaseStrategy.Percent, 10m, RoundingMode.None, 100m, 15));

        var result = await ExecuteAsync(request);

        result.ProductCount.ShouldBe(2);
        result.ChangedCount.ShouldBe(2);
        var change = result.Changes.Single(item => item.ProductId == _cheapProduct.ProductId);
        change.CurrentPrice.ShouldBe(975m);
        change.ProposedPrice.ShouldBe(852.50m);
        change.ProposedProfit.ShouldBe(77.50m);
        change.IsLowProfit.ShouldBeTrue();
    }

    [Fact]
    public async Task ExecuteAsync_SupplierNameRepeatsSizeAndGender_ReturnsDisplayNameSizeAndGender()
    {
        var product = new ProductCost(Guid.CreateVersion7(), "Khamrah EDP 100ml Unisex", 100, Gender.Unisex, _brandId, "Lattafa", 600m);
        _store.Products.Add(product);
        var rule = new NewPricingRule(PricingRuleScope.Brand, _brandId, PriceAction.FixedPrice, 1500m, null, null);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(NewRule: rule));

        var change = result.Changes.Single(item => item.ProductId == product.ProductId);
        change.Name.ShouldBe("Khamrah EDP 100ml Unisex");
        change.DisplayName.ShouldBe("Khamrah EDP");
        change.SizeMl.ShouldBe(100);
        change.Gender.ShouldBe(Gender.Unisex);
        change.PieceCount.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_ProposedRanges_OnlyListsProductsThatChange()
    {
        PriceRangeDefinition[] ranges = [new(0m, 1000m, PriceAction.AddAmount, 250m), new(1000m, null, PriceAction.AddAmount, 300m)];

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(Ranges: ranges));

        result.ProductCount.ShouldBe(2);
        result.ChangedCount.ShouldBe(1);
        result.Changes.ShouldHaveSingleItem().ProductId.ShouldBe(_cheapProduct.ProductId);
    }

    [Fact]
    public async Task ExecuteAsync_ProposedNewBrandRule_OnlyChangesThatBrand()
    {
        var rule = new NewPricingRule(PricingRuleScope.Brand, _brandId, PriceAction.FixedPrice, 1500m, null, null);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(NewRule: rule));

        result.Changes.ShouldHaveSingleItem().ProposedPrice.ShouldBe(1500m);
    }

    [Fact]
    public async Task ExecuteAsync_NewOfferRule_ReturnsCurrentAndProposedCompareAtPrice()
    {
        var rule = new NewPricingRule(PricingRuleScope.Brand, _brandId, PriceAction.AddAmount, 100m, null, null, ShowAsOffer: true);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(NewRule: rule));

        var change = result.Changes.ShouldHaveSingleItem();
        change.ProposedPrice.ShouldBe(875m);
        change.CurrentCompareAtPrice.ShouldBeNull();
        change.ProposedCompareAtPrice.ShouldBe(975m);
    }

    [Fact]
    public async Task ExecuteAsync_RemoveOfferRule_ReturnsTheCompareAtPriceItHadToday()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.AddAmount, 100m, null, null, _now, showAsOffer: true);
        _store.Rules.Add(rule);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(RuleRemoval: new PricingRuleRemoval(rule.Id)));

        var change = result.Changes.ShouldHaveSingleItem();
        change.CurrentPrice.ShouldBe(875m);
        change.CurrentCompareAtPrice.ShouldBe(975m);
        change.ProposedPrice.ShouldBe(975m);
        change.ProposedCompareAtPrice.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAsync_OnlyTheOfferChanges_ListsTheProductAsChanged()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.AddAmount, 100m, null, null, _now);
        _store.Rules.Add(rule);
        var change = new PricingRuleChange(rule.Id, PriceAction.AddAmount, 100m, null, null, ShowAsOffer: true);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(RuleChange: change));

        result.ChangedCount.ShouldBe(1);
        var item = result.Changes.ShouldHaveSingleItem();
        item.CurrentPrice.ShouldBe(item.ProposedPrice);
        item.ProposedCompareAtPrice.ShouldBe(975m);
    }

    [Fact]
    public async Task ExecuteAsync_ProposedChangeToExistingRule_ReplacesItInsteadOfAddingOne()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 1000m, null, null, _now);
        _store.Rules.Add(rule);
        var change = new PricingRuleChange(rule.Id, PriceAction.FixedPrice, 1100m, null, null);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(RuleChange: change));

        var item = result.Changes.ShouldHaveSingleItem();
        item.CurrentPrice.ShouldBe(1000m);
        item.ProposedPrice.ShouldBe(1100m);
    }

    [Fact]
    public async Task ExecuteAsync_ChangeToInactiveRule_StaysInactiveAndChangesNothing()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 1000m, null, null, _now);
        rule.Deactivate();
        _store.Rules.Add(rule);
        var change = new PricingRuleChange(rule.Id, PriceAction.FixedPrice, 1100m, null, null);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(RuleChange: change));

        result.ChangedCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_ActivateInactiveRule_AppliesItToItsBrand()
    {
        var rule = InactiveBrandRule(1500m);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(RuleActivation: new PricingRuleActivation(rule.Id, true)));

        var item = result.Changes.ShouldHaveSingleItem();
        item.ProductId.ShouldBe(_cheapProduct.ProductId);
        item.CurrentPrice.ShouldBe(975m);
        item.ProposedPrice.ShouldBe(1500m);
        rule.IsActive.ShouldBeFalse();
    }

    [Fact]
    public async Task ExecuteAsync_DeactivateActiveRule_ReturnsToTheBasePrice()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 1500m, null, null, _now);
        _store.Rules.Add(rule);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(RuleActivation: new PricingRuleActivation(rule.Id, false)));

        var item = result.Changes.ShouldHaveSingleItem();
        item.CurrentPrice.ShouldBe(1500m);
        item.ProposedPrice.ShouldBe(975m);
        rule.IsActive.ShouldBeTrue();
    }

    [Fact]
    public async Task ExecuteAsync_RemoveActiveRule_ReturnsToTheBasePriceAndKeepsTheRule()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 1500m, null, null, _now);
        _store.Rules.Add(rule);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(RuleRemoval: new PricingRuleRemoval(rule.Id)));

        var item = result.Changes.ShouldHaveSingleItem();
        item.CurrentPrice.ShouldBe(1500m);
        item.ProposedPrice.ShouldBe(975m);
        _store.Rules.ShouldContain(rule);
        _store.SaveCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_RemovalOfUnknownRule_ReturnsPricingRuleNotFound()
    {
        var result = await CreateUseCase().ExecuteAsync(new PreviewPricingChangeRequest(RuleRemoval: new PricingRuleRemoval(Guid.CreateVersion7())), Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(PricingErrors.PricingRuleNotFound);
    }

    [Fact]
    public async Task ExecuteAsync_ChangeAndActivationOfTheSameRule_AppliesBoth()
    {
        var rule = InactiveBrandRule(1500m);
        var request = new PreviewPricingChangeRequest(
            RuleChange: new PricingRuleChange(rule.Id, PriceAction.FixedPrice, 1200m, null, null),
            RuleActivation: new PricingRuleActivation(rule.Id, true));

        var result = await ExecuteAsync(request);

        result.Changes.ShouldHaveSingleItem().ProposedPrice.ShouldBe(1200m);
    }

    [Fact]
    public async Task ExecuteAsync_ActivateWithAnotherActiveRule_ReturnsDuplicateActiveRule()
    {
        var rule = InactiveBrandRule(1500m);
        _store.Rules.Add(PricingRule.ForBrand(_brandId, PriceAction.AddAmount, 1m, null, null, _now));

        var result = await CreateUseCase().ExecuteAsync(new PreviewPricingChangeRequest(RuleActivation: new PricingRuleActivation(rule.Id, true)), Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(PricingErrors.DuplicateActiveRule);
    }

    [Fact]
    public async Task ExecuteAsync_ActivateAlreadyActiveRule_DoesNotCountItselfAsDuplicate()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 1500m, null, null, _now);
        _store.Rules.Add(rule);

        var result = await CreateUseCase().ExecuteAsync(new PreviewPricingChangeRequest(RuleActivation: new PricingRuleActivation(rule.Id, true)), Token);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ChangedCount.ShouldBe(0);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task ExecuteAsync_ActivationOfUnknownRule_ReturnsPricingRuleNotFound(bool isActive)
    {
        var request = new PreviewPricingChangeRequest(RuleActivation: new PricingRuleActivation(Guid.CreateVersion7(), isActive));

        var result = await CreateUseCase().ExecuteAsync(request, Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(PricingErrors.PricingRuleNotFound);
    }

    [Fact]
    public async Task ExecuteAsync_NothingProposed_ReportsNoChanges()
    {
        var result = await ExecuteAsync(new PreviewPricingChangeRequest());

        result.ProductCount.ShouldBe(2);
        result.ChangedCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_AnyProposal_SavesNothingAndKeepsLoadedConfiguration()
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, 1000m, null, null, _now);
        _store.Rules.Add(rule);
        var currentRanges = _store.Ranges;
        var request = new PreviewPricingChangeRequest(
            new PricingSettingsValues(BaseStrategy.Percent, 50m, RoundingMode.EndsInNine, 1m, 1),
            [new PriceRangeDefinition(0m, null, PriceAction.AddAmount, 1m)],
            RuleChange: new PricingRuleChange(rule.Id, PriceAction.AddAmount, 5m, null, null));

        await ExecuteAsync(request);

        _store.SaveCount.ShouldBe(0);
        _store.Settings.ActiveBaseStrategy.ShouldBe(BaseStrategy.Ranges);
        _store.Settings.BasePercent.ShouldBe(PricingSettings.DefaultBasePercent);
        _store.Ranges.ShouldBeSameAs(currentRanges);
        rule.Action.ShouldBe(PriceAction.FixedPrice);
        rule.Value.ShouldBe(1000m);
    }

    [Fact]
    public async Task ExecuteAsync_ProposalLaterSaved_MatchesTheRealPrice()
    {
        var values = new PricingSettingsValues(BaseStrategy.Percent, 10m, RoundingMode.UpToNearestTen, 100m, 15);
        var preview = await ExecuteAsync(new PreviewPricingChangeRequest(Settings: values));

        await new UpdatePricingSettings(_store).ExecuteAsync(values, Token);

        var configuration = new PricingConfiguration(_store.Settings, _store.Ranges, _store.Rules);
        foreach (var item in preview.Changes)
        {
            var product = _store.Products.Single(candidate => candidate.ProductId == item.ProductId);
            PriceCalculator.Calculate(product.Cost, product.BrandId, product.ProductId, configuration, _now).SalePrice.ShouldBe(item.ProposedPrice);
        }
    }

    [Fact]
    public async Task ExecuteAsync_InvalidSettingsRangesAndRule_ReturnsEveryError()
    {
        var useCase = CreateUseCase();
        var request = new PreviewPricingChangeRequest(
            new PricingSettingsValues(BaseStrategy.Percent, 501m, RoundingMode.None, 100m, 15),
            [],
            new NewPricingRule(PricingRuleScope.Brand, _brandId, PriceAction.AddAmount, -1m, null, null),
            new PricingRuleChange(Guid.CreateVersion7(), PriceAction.AddAmount, 1m, null, null));

        var result = await useCase.ExecuteAsync(request, Token);

        result.Errors.Select(error => error.Code).ShouldBe(["BasePercentOutOfRange", "NoRanges", PricingErrors.PricingRuleNotFound, "NegativeAmount"]);
    }

    [Fact]
    public async Task ExecuteAsync_NewRuleForTargetWithActiveRule_ReturnsDuplicateActiveRule()
    {
        _store.Rules.Add(PricingRule.ForBrand(_brandId, PriceAction.AddAmount, 1m, null, null, _now));
        var request = new PreviewPricingChangeRequest(NewRule: new NewPricingRule(PricingRuleScope.Brand, _brandId, PriceAction.AddAmount, 2m, null, null));

        var result = await CreateUseCase().ExecuteAsync(request, Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(PricingErrors.DuplicateActiveRule);
    }

    [Fact]
    public async Task ExecuteAsync_ProductRuleBelowCost_CountsTheLossToConfirm()
    {
        var rule = new NewPricingRule(PricingRuleScope.Product, _cheapProduct.ProductId, PriceAction.FixedPrice, 500m, null, null);
        _store.ExistingTargets.Add(_cheapProduct.ProductId);

        var result = await ExecuteAsync(new PreviewPricingChangeRequest(NewRule: rule));

        result.LossCount.ShouldBe(1);
        result.TotalLoss.ShouldBe(275m);
    }

    [Fact]
    public async Task ExecuteAsync_ChangeWithoutLoss_ReportsNoLoss()
    {
        var request = new PreviewPricingChangeRequest(Settings: new PricingSettingsValues(BaseStrategy.Percent, 10m, RoundingMode.None, 100m, 15));

        var result = await ExecuteAsync(request);

        result.LossCount.ShouldBe(0);
        result.TotalLoss.ShouldBe(0m);
    }
    private async Task<PricingPreviewDto> ExecuteAsync(PreviewPricingChangeRequest request)
    {
        var result = await CreateUseCase().ExecuteAsync(request, Token);
        return result.Value;
    }

    private PricingRule InactiveBrandRule(decimal fixedPrice)
    {
        var rule = PricingRule.ForBrand(_brandId, PriceAction.FixedPrice, fixedPrice, null, null, _now);
        rule.Deactivate();
        _store.Rules.Add(rule);
        return rule;
    }

    private PreviewPricingChange CreateUseCase() => new(_store, _store, new FixedTimeProvider(_now));
}
