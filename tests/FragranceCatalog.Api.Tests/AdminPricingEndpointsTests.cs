using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Infrastructure.Persistence;

namespace FragranceCatalog.Api.Tests;

public sealed class AdminPricingEndpointsTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task ListBrands_SignedIn_ReturnsIdNameAndSlugByName()
    {
        var lattafa = await AddBrandAsync("Lattafa");
        var afnan = await AddBrandAsync("Afnan");
        using var client = await _api.CreateSignedInClientAsync(Token);

        var brands = await client.GetFromJsonAsync<JsonElement>("/api/admin/brands", Token);

        brands.EnumerateArray().Select(brand => brand.GetProperty("id").GetGuid()).ShouldBe([afnan.Id, lattafa.Id]);
        brands[0].GetProperty("name").GetString().ShouldBe("Afnan");
        brands[0].GetProperty("slug").GetString().ShouldBe("afnan");
    }

    [Fact]
    public async Task GetPricing_RulesForBrandAndProduct_NamesEachTarget()
    {
        var product = await AddProductAsync();
        await AddRuleAsync(PricingRule.ForBrand(product.BrandId, PriceAction.AddAmount, 50m, null, null, DateTimeOffset.UtcNow));
        await AddRuleAsync(PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 1500m, null, null, DateTimeOffset.UtcNow));
        using var client = await _api.CreateSignedInClientAsync(Token);

        var pricing = await client.GetFromJsonAsync<JsonElement>("/api/admin/pricing", Token);

        var rulesByScope = pricing.GetProperty("rules").EnumerateArray()
            .ToDictionary(rule => rule.GetProperty("scope").GetString()!);
        rulesByScope["Brand"].GetProperty("targetName").GetString().ShouldBe("Lattafa");
        rulesByScope["Brand"].GetProperty("targetGender").ValueKind.ShouldBe(JsonValueKind.Null);
        rulesByScope["Product"].GetProperty("targetName").GetString().ShouldBe("Asad EDP");
        rulesByScope["Product"].GetProperty("targetSizeMl").GetInt32().ShouldBe(100);
        rulesByScope["Product"].GetProperty("targetGender").GetString().ShouldBe(product.Gender.ToString());
    }

    [Fact]
    public async Task GetPricing_ProductRuleBelowCost_ReportsTheLossAndPausedRulesNone()
    {
        var product = await AddProductAsync();
        var paused = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 400m, null, null, DateTimeOffset.UtcNow.AddMinutes(-1));
        paused.Deactivate();
        await AddRuleAsync(paused);
        var losing = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 500m, null, null, DateTimeOffset.UtcNow);
        await AddRuleAsync(losing);
        using var client = await _api.CreateSignedInClientAsync(Token);

        var pricing = await client.GetFromJsonAsync<JsonElement>("/api/admin/pricing", Token);

        var impacts = pricing.GetProperty("rules").EnumerateArray()
            .ToDictionary(rule => rule.GetProperty("id").GetGuid(), rule => rule.GetProperty("impact"));
        impacts[paused.Id].ValueKind.ShouldBe(JsonValueKind.Null);
        impacts[losing.Id].GetProperty("isScheduled").GetBoolean().ShouldBeFalse();
        impacts[losing.Id].GetProperty("productCount").GetInt32().ShouldBe(1);
        impacts[losing.Id].GetProperty("lossCount").GetInt32().ShouldBe(1);
        impacts[losing.Id].GetProperty("totalLoss").GetDecimal().ShouldBe(275m);
    }

    [Fact]
    public async Task Preview_NewRuleBelowCost_ReportsTheLossToConfirm()
    {
        var product = await AddProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync(
            "/api/admin/pricing/preview",
            new { NewRule = new { Scope = "Product", TargetId = product.Id, Action = "FixedPrice", Value = 500m } },
            Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        preview.GetProperty("lossCount").GetInt32().ShouldBe(1);
        preview.GetProperty("totalLoss").GetDecimal().ShouldBe(275m);
    }

    [Fact]
    public async Task Preview_ActivateInactiveRule_ListsTheProductItWouldChange()
    {
        var product = await AddProductAsync();
        var rule = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 1500m, null, null, DateTimeOffset.UtcNow);
        rule.Deactivate();
        await AddRuleAsync(rule);
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/preview", new { RuleActivation = new { RuleId = rule.Id, IsActive = true } }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        var change = preview.GetProperty("changes").EnumerateArray().ShouldHaveSingleItem();
        change.GetProperty("productId").GetGuid().ShouldBe(product.Id);
        change.GetProperty("proposedPrice").GetDecimal().ShouldBe(1500m);
        await using var context = _api.CreateDbContext();
        context.PricingRules.Single(stored => stored.Id == rule.Id).IsActive.ShouldBeFalse();
    }

    [Fact]
    public async Task Preview_ActivateUnknownRule_ReturnsNotFoundProblem()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/preview", new { RuleActivation = new { RuleId = Guid.CreateVersion7(), IsActive = true } }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe("PricingRuleNotFound");
    }

    [Fact]
    public async Task ListProducts_ProductWithPhotos_ReturnsTheFirstOneAsMainImage()
    {
        await AddProductAsync(["https://example.com/main.jpg", "https://example.com/side.jpg"]);
        using var client = await _api.CreateSignedInClientAsync(Token);

        var products = await client.GetFromJsonAsync<JsonElement>("/api/admin/products", Token);

        products.EnumerateArray().ShouldHaveSingleItem().GetProperty("mainImageUrl").GetString().ShouldBe("https://example.com/main.jpg");
    }

    [Fact]
    public async Task DeleteRule_ExistingRule_DeletesItForGood()
    {
        var product = await AddProductAsync();
        var rule = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 1500m, null, null, DateTimeOffset.UtcNow);
        await AddRuleAsync(rule);
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.DeleteAsync($"/api/admin/pricing/rules/{rule.Id}", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NoContent);
        await using var context = _api.CreateDbContext();
        context.PricingRules.Any(stored => stored.Id == rule.Id).ShouldBeFalse();
    }

    [Fact]
    public async Task DeleteRule_UnknownRule_ReturnsNotFoundProblem()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.DeleteAsync($"/api/admin/pricing/rules/{Guid.CreateVersion7()}", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe("PricingRuleNotFound");
    }

    [Fact]
    public async Task Preview_RemoveRule_ListsTheProductItWouldChangeAndKeepsTheRule()
    {
        var product = await AddProductAsync();
        var rule = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 1500m, null, null, DateTimeOffset.UtcNow);
        await AddRuleAsync(rule);
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/preview", new { RuleRemoval = new { RuleId = rule.Id } }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        var change = preview.GetProperty("changes").EnumerateArray().ShouldHaveSingleItem();
        change.GetProperty("currentPrice").GetDecimal().ShouldBe(1500m);
        change.GetProperty("proposedPrice").GetDecimal().ShouldBe(975m);
        await using var context = _api.CreateDbContext();
        context.PricingRules.Any(stored => stored.Id == rule.Id).ShouldBeTrue();
    }

    [Fact]
    public async Task CreateRule_ShownAsOffer_CatalogAndPanelShowTheCrossedOutPrice()
    {
        var product = await AddProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);
        var rule = new { Scope = "Product", TargetId = product.Id, Action = "FixedPrice", Value = 900m, ShowAsOffer = true };

        var created = await client.PostAsJsonAsync("/api/admin/pricing/rules", rule, Token);
        var catalog = await client.GetFromJsonAsync<JsonElement>("/api/catalog/products?isOnSaleOnly=true", Token);
        var adminProducts = await client.GetFromJsonAsync<JsonElement>("/api/admin/products", Token);

        created.StatusCode.ShouldBe(HttpStatusCode.Created);
        (await created.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("showAsOffer").GetBoolean().ShouldBeTrue();
        var listed = catalog.GetProperty("items").EnumerateArray().ShouldHaveSingleItem();
        listed.GetProperty("price").GetDecimal().ShouldBe(900m);
        listed.GetProperty("compareAtPrice").GetDecimal().ShouldBe(975m);
        listed.GetProperty("isOnSale").GetBoolean().ShouldBeTrue();
        var adminProduct = adminProducts.EnumerateArray().ShouldHaveSingleItem();
        adminProduct.GetProperty("compareAtPrice").GetDecimal().ShouldBe(975m);
        adminProduct.GetProperty("brandId").GetGuid().ShouldBe(product.BrandId);
        adminProduct.GetProperty("gender").GetString().ShouldBe("Men");
        adminProduct.GetProperty("sizeMl").GetInt32().ShouldBe(100);
    }

    [Fact]
    public async Task UpdateGeneral_ValidSettingsAndRanges_SavesBoth()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PutAsJsonAsync("/api/admin/pricing/general", GeneralChange(minProfit: 180m, firstRangeAmount: 250m), Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var saved = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        saved.GetProperty("settings").GetProperty("minProfit").GetDecimal().ShouldBe(180m);
        saved.GetProperty("ranges").EnumerateArray().Select(range => range.GetProperty("value").GetDecimal()).ShouldBe([250m, 300m]);
        await using var context = _api.CreateDbContext();
        context.PricingSettings.Single().MinProfit.ShouldBe(180m);
        context.PriceRanges.OrderBy(range => range.MinCost).Select(range => range.Value).ToList().ShouldBe([250m, 300m]);
    }

    [Fact]
    public async Task UpdateGeneral_InvalidRanges_SavesNeitherSettingsNorRanges()
    {
        await using var before = _api.CreateDbContext();
        var originalMinProfit = before.PricingSettings.Single().MinProfit;
        var originalRangeIds = before.PriceRanges.Select(range => range.Id).OrderBy(id => id).ToList();
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PutAsJsonAsync("/api/admin/pricing/general", GeneralChange(minProfit: originalMinProfit + 1m, firstRangeAmount: -1m), Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        var error = problem.GetProperty("errors").EnumerateArray().ShouldHaveSingleItem();
        error.GetProperty("code").GetString().ShouldBe("NegativeAmount");
        error.GetProperty("position").GetInt32().ShouldBe(0);
        await using var after = _api.CreateDbContext();
        after.PricingSettings.Single().MinProfit.ShouldBe(originalMinProfit);
        after.PriceRanges.Select(range => range.Id).OrderBy(id => id).ToList().ShouldBe(originalRangeIds);
    }

    [Fact]
    public async Task UpdateGeneral_InvalidSettingsAndRanges_ReturnsEveryErrorTogether()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PutAsJsonAsync("/api/admin/pricing/general", GeneralChange(minProfit: -1m, firstRangeAmount: -1m), Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("errors").EnumerateArray().Select(error => error.GetProperty("code").GetString()).ShouldBe(["NegativeMinProfit", "NegativeAmount"]);
    }

    [Fact]
    public async Task Preview_BodyOfTheGeneralChange_PreviewsWithoutSaving()
    {
        var product = await AddProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/preview", GeneralChange(minProfit: 180m, firstRangeAmount: 250m), Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var preview = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        var change = preview.GetProperty("changes").EnumerateArray().ShouldHaveSingleItem();
        change.GetProperty("productId").GetGuid().ShouldBe(product.Id);
        change.GetProperty("proposedPrice").GetDecimal().ShouldBe(1025m);
        await using var context = _api.CreateDbContext();
        context.PricingSettings.Single().MinProfit.ShouldNotBe(180m);
    }

    [Fact]
    public async Task Preview_RuleShownAsOffer_ReturnsCurrentAndProposedCompareAtPrice()
    {
        var product = await AddProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);
        var rule = new { Scope = "Product", TargetId = product.Id, Action = "FixedPrice", Value = 900m, ShowAsOffer = true };

        var response = await client.PostAsJsonAsync("/api/admin/pricing/preview", new { NewRule = rule }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var change = (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("changes").EnumerateArray().ShouldHaveSingleItem();
        change.GetProperty("currentCompareAtPrice").ValueKind.ShouldBe(JsonValueKind.Null);
        change.GetProperty("proposedCompareAtPrice").GetDecimal().ShouldBe(975m);
    }

    private static object GeneralChange(decimal minProfit, decimal firstRangeAmount) => new
    {
        Settings = new { ActiveBaseStrategy = "Ranges", BasePercent = 10m, RoundingMode = "None", MinProfit = minProfit, CostChangeAlertPercent = 15 },
        Ranges = new object[]
        {
            new { MinCost = 0m, MaxCost = 1000m, Action = "AddAmount", Value = firstRangeAmount },
            new { MinCost = 1000m, MaxCost = (decimal?)null, Action = "AddAmount", Value = 300m },
        },
    };

    private async Task<Brand> AddBrandAsync(string name)
    {
        await using var context = _api.CreateDbContext();
        var brand = Brand.Create(name, Slug.FromText(name));
        context.Brands.Add(brand);
        await context.SaveChangesAsync(Token);
        return brand;
    }

    private async Task<Product> AddProductAsync(IEnumerable<string>? imageUrls = null)
    {
        var brand = await AddBrandAsync("Lattafa");
        await using var context = _api.CreateDbContext();
        var details = new SupplierProductDetails("https://magnaperfumes.com/asad/", "Asad EDP 100ml", brand.Id, Gender.Men, 100, "Fragancia", true);
        var product = Product.Create(SeedData.MagnaSupplierId, "1001", Slug.FromText("asad-edp-100ml"), details, 775m, null, DateTimeOffset.UtcNow);
        product.ReplaceImages(imageUrls ?? []);
        context.Products.Add(product);
        await context.SaveChangesAsync(Token);
        return product;
    }

    private async Task AddRuleAsync(PricingRule rule)
    {
        await using var context = _api.CreateDbContext();
        context.PricingRules.Add(rule);
        await context.SaveChangesAsync(Token);
    }
}
