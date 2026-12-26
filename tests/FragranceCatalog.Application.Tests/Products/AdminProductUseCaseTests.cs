using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Products;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Tests.Products;

public sealed class AdminProductUseCaseTests
{
    private static readonly DateTimeOffset _now = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);

    private readonly FakeAdminProductStore _store = new();
    private readonly FakePricingStore _pricing = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ListAdminProducts_ProductWithBaseRange_ReturnsCostPriceProfitAndRule()
    {
        var record = Record(775m);
        _store.Records.Add(record);

        var products = await ListAsync(new AdminProductFilter());

        var product = products.ShouldHaveSingleItem();
        product.Cost.ShouldBe(775m);
        product.SalePrice.ShouldBe(975m);
        product.Profit.ShouldBe(200m);
        product.AppliedRuleType.ShouldBe(AppliedRuleType.BaseRange);
        product.AppliedRuleId.ShouldBe(_pricing.Ranges[0].Id);
        product.IsLowProfit.ShouldBeFalse();
        product.Gender.ShouldBe(Gender.Men);
        product.SizeMl.ShouldBe(100);
        product.CompareAtPrice.ShouldBeNull();
    }

    [Fact]
    public async Task ListAdminProducts_AnyProduct_ReturnsItsBrandIdAndName()
    {
        var record = Record(775m);
        _store.Records.Add(record);

        var products = await ListAsync(new AdminProductFilter());

        var product = products.ShouldHaveSingleItem();
        product.BrandId.ShouldBe(record.BrandId);
        product.BrandName.ShouldBe("Lattafa");
    }

    [Fact]
    public async Task ListAdminProducts_NameWithBrandSizeAndGender_ReturnsFullNameAndDisplayName()
    {
        _store.Records.Add(Record(775m) with { Name = "Lattafa Asad Elixir EDP 100ml Caballero" });

        var products = await ListAsync(new AdminProductFilter());

        var product = products.ShouldHaveSingleItem();
        product.Name.ShouldBe("Lattafa Asad Elixir EDP 100ml Caballero");
        product.DisplayName.ShouldBe("Asad Elixir EDP");
    }

    [Fact]
    public async Task ListAdminProducts_GiftSet_TellsItsPieces()
    {
        _store.Records.Add(Record(775m) with { Name = "Asad Estuche 3 Piezas Caballero EDP 100ml + Desodorante 150ml + Miniatura 10ml" });
        _store.Records.Add(Record(775m) with { Name = "Yara EDP 100ml" });

        var products = await ListAsync(new AdminProductFilter());

        products.Select(product => product.PieceCount).ShouldBe([3, null], ignoreOrder: true);
    }

    [Fact]
    public async Task ListAdminProducts_NameWithItsBrandAfterBy_RemovesTheBrandFromTheDisplayName()
    {
        _store.Records.Add(Record(775m) with { Name = "Yara by LATTAFA EDP 100ml Caballero" });

        var products = await ListAsync(new AdminProductFilter());

        products.ShouldHaveSingleItem().DisplayName.ShouldBe("Yara EDP");
    }

    [Fact]
    public async Task ListAdminProducts_PausedProductExceptionAndBrandRule_ReportsThePausedExceptionToEdit()
    {
        var record = Record(775m);
        var paused = PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 900m, null, null, _now);
        paused.Deactivate();
        _pricing.Rules.Add(paused);
        _pricing.Rules.Add(PricingRule.ForBrand(record.BrandId, PriceAction.AddAmount, 300m, null, null, _now));
        _store.Records.Add(record);

        var products = await ListAsync(new AdminProductFilter());

        var product = products.ShouldHaveSingleItem();
        product.AppliedRuleType.ShouldBe(AppliedRuleType.BrandRule);
        product.ProductExceptionId.ShouldBe(paused.Id);
    }

    [Fact]
    public async Task ListAdminProducts_ActiveAndNewerPausedExceptions_ReportsTheActiveOne()
    {
        var record = Record(775m);
        var scheduled = PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 900m, _now.AddDays(3), null, _now.AddDays(-2));
        var newerPaused = PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 950m, null, null, _now.AddDays(-1));
        newerPaused.Deactivate();
        _pricing.Rules.AddRange([newerPaused, scheduled]);
        _store.Records.Add(record);

        var products = await ListAsync(new AdminProductFilter());

        products.ShouldHaveSingleItem().ProductExceptionId.ShouldBe(scheduled.Id);
    }

    [Fact]
    public async Task ListAdminProducts_OnlyAnExpiredExceptionOrAnotherProducts_ReportsNoExceptionToEdit()
    {
        var record = Record(775m);
        _pricing.Rules.Add(PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 900m, _now.AddDays(-9), _now.AddDays(-1), _now.AddDays(-10)));
        _pricing.Rules.Add(PricingRule.ForProduct(Guid.CreateVersion7(), PriceAction.FixedPrice, 900m, null, null, _now));
        _store.Records.Add(record);

        var products = await ListAsync(new AdminProductFilter());

        products.ShouldHaveSingleItem().ProductExceptionId.ShouldBeNull();
    }

    [Fact]
    public async Task ListAdminProducts_RuleShownAsOffer_ReportsTheCompareAtPrice()
    {
        var record = Record(775m);
        _pricing.Rules.Add(PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 900m, null, null, _now, showAsOffer: true));
        _store.Records.Add(record);

        var products = await ListAsync(new AdminProductFilter());

        products.ShouldHaveSingleItem().CompareAtPrice.ShouldBe(975m);
    }

    [Fact]
    public async Task ListAdminProducts_ProductRule_ReportsThatRule()
    {
        var record = Record(775m);
        var rule = PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 800m, null, null, _now);
        _pricing.Rules.Add(rule);
        _store.Records.Add(record);

        var products = await ListAsync(new AdminProductFilter());

        var product = products.ShouldHaveSingleItem();
        product.AppliedRuleType.ShouldBe(AppliedRuleType.ProductRule);
        product.AppliedRuleId.ShouldBe(rule.Id);
        product.IsLowProfit.ShouldBeTrue();
    }

    [Fact]
    public async Task ListAdminProducts_LowProfitOnly_FiltersAfterPricing()
    {
        var lowProfit = Record(775m);
        _pricing.Rules.Add(PricingRule.ForProduct(lowProfit.Id, PriceAction.FixedPrice, 800m, null, null, _now));
        _store.Records.AddRange([lowProfit, Record(775m)]);

        var products = await ListAsync(new AdminProductFilter(IsLowProfitOnly: true));

        products.ShouldHaveSingleItem().Id.ShouldBe(lowProfit.Id);
    }

    [Fact]
    public async Task ListAdminProducts_AnyFilter_PassesItToTheStore()
    {
        var filter = new AdminProductFilter("asad", Guid.CreateVersion7(), IncludeDiscontinued: true);

        await ListAsync(filter);

        _store.ReceivedFilter.ShouldBe(filter);
    }

    [Fact]
    public async Task ListAdminProducts_ProductWithPhoto_ReturnsItsMainImage()
    {
        _store.Records.AddRange([Record(775m) with { MainImageUrl = "https://example.com/asad.jpg" }, Record(800m)]);

        var products = await ListAsync(new AdminProductFilter());

        products.Select(product => product.MainImageUrl).ShouldBe(["https://example.com/asad.jpg", null]);
    }

    [Fact]
    public async Task ListAdminBrands_StoredBrands_ReturnsIdNameAndSlugInStoreOrder()
    {
        var afnan = Brand.Create("Afnan", Slug.FromText("Afnan"));
        var lattafa = Brand.Create("Lattafa", Slug.FromText("Lattafa"));
        _store.Brands.AddRange([afnan, lattafa]);

        var brands = await new ListAdminBrands(_store).ExecuteAsync(Token);

        brands.ShouldBe([new AdminBrandDto(afnan.Id, "Afnan", "afnan"), new AdminBrandDto(lattafa.Id, "Lattafa", "lattafa")]);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task SetProductVisibility_ExistingProduct_ChangesAndSavesIt(bool isHidden)
    {
        var product = NewProduct();
        _store.Products.Add(product);
        if (!isHidden)
        {
            product.Hide();
        }

        var result = await new SetProductVisibility(_store).ExecuteAsync(product.Id, isHidden, Token);

        result.IsSuccess.ShouldBeTrue();
        product.IsHidden.ShouldBe(isHidden);
        _store.SaveCount.ShouldBe(1);
    }

    [Fact]
    public async Task SetProductVisibility_ProductDoesNotExist_ReturnsProductNotFound()
    {
        var result = await new SetProductVisibility(_store).ExecuteAsync(Guid.CreateVersion7(), true, Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(PricingErrors.ProductNotFound);
        _store.SaveCount.ShouldBe(0);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task SetProductFeatured_ExistingProduct_ChangesAndSavesIt(bool isFeatured)
    {
        var product = NewProduct();
        _store.Products.Add(product);
        if (!isFeatured)
        {
            product.Feature();
        }

        var result = await new SetProductFeatured(_store).ExecuteAsync(product.Id, isFeatured, Token);

        result.IsSuccess.ShouldBeTrue();
        product.IsFeatured.ShouldBe(isFeatured);
        _store.SaveCount.ShouldBe(1);
    }

    [Fact]
    public async Task SetProductFeatured_ProductDoesNotExist_ReturnsProductNotFound()
    {
        var result = await new SetProductFeatured(_store).ExecuteAsync(Guid.CreateVersion7(), true, Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(PricingErrors.ProductNotFound);
    }

    private static AdminProductRecord Record(decimal cost) =>
        new(Guid.CreateVersion7(), "Asad", Guid.CreateVersion7(), "Lattafa", Gender.Men, 100, cost, true, false, false, false, null);

    private static Product NewProduct()
    {
        var details = new SupplierProductDetails("https://magnaperfumes.com/a/", "Asad", Guid.CreateVersion7(), Gender.Men, 100, string.Empty, true);
        return Product.Create(Guid.CreateVersion7(), "1", Slug.FromText("asad"), details, 775m, null, _now);
    }

    private Task<IReadOnlyList<AdminProductDto>> ListAsync(AdminProductFilter filter) =>
        new ListAdminProducts(_store, _pricing, new FixedTimeProvider(_now)).ExecuteAsync(filter, Token);
}
