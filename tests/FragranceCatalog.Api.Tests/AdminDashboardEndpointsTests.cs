using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Infrastructure.Persistence;

namespace FragranceCatalog.Api.Tests;

public sealed class AdminDashboardEndpointsTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task GetDashboard_PerfumeSoldBelowCost_ListsTheLossAndCountsItsAlertLikeTheCounter()
    {
        var (product, rule) = await AddPerfumeAtFixedPriceAsync(700m);
        using var client = await _api.CreateSignedInClientAsync(Token);

        var dashboard = await client.GetFromJsonAsync<JsonElement>("/api/admin/dashboard", Token);
        var counter = await client.GetFromJsonAsync<JsonElement>("/api/admin/pricing/alerts/count", Token);

        var lossProducts = dashboard.GetProperty("lossProducts");
        lossProducts.GetProperty("count").GetInt32().ShouldBe(1);
        var loss = lossProducts.GetProperty("examples").EnumerateArray().ShouldHaveSingleItem();
        loss.GetProperty("productId").GetGuid().ShouldBe(product.Id);
        loss.GetProperty("profit").GetDecimal().ShouldBe(-75m);
        loss.GetProperty("appliedRuleId").GetGuid().ShouldBe(rule.Id);
        var unreviewed = dashboard.GetProperty("unreviewedAlerts");
        unreviewed.GetProperty("count").GetInt32().ShouldBe(counter.GetProperty("pendingCount").GetInt32());
        unreviewed.GetProperty("examples").GetArrayLength().ShouldBe(0);
    }

    [Fact]
    public async Task GetDashboard_ExceptionEndingTomorrow_ListsItWithTheNameOfItsPerfume()
    {
        var product = await AddProductAsync();
        var rule = PricingRule.ForProduct(product.Id, PriceAction.AddPercent, 10m, null, DateTimeOffset.UtcNow.AddDays(1), DateTimeOffset.UtcNow);
        await using (var context = _api.CreateDbContext())
        {
            context.PricingRules.Add(rule);
            await context.SaveChangesAsync(Token);
        }

        using var client = await _api.CreateSignedInClientAsync(Token);

        var dashboard = await client.GetFromJsonAsync<JsonElement>("/api/admin/dashboard", Token);

        var ending = dashboard.GetProperty("endingExceptions");
        ending.GetProperty("count").GetInt32().ShouldBe(1);
        var example = ending.GetProperty("examples").EnumerateArray().ShouldHaveSingleItem();
        example.GetProperty("ruleId").GetGuid().ShouldBe(rule.Id);
        example.GetProperty("targetName").GetString().ShouldBe("Asad EDP");
        example.GetProperty("targetSizeMl").GetInt32().ShouldBe(100);
        example.GetProperty("targetGender").GetString().ShouldBe(product.Gender.ToString());
    }

    [Fact]
    public async Task GetDashboard_NothingPending_ReturnsEmptyCardsAndTheSchedule()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var dashboard = await client.GetFromJsonAsync<JsonElement>("/api/admin/dashboard", Token);

        dashboard.GetProperty("lossProducts").GetProperty("count").GetInt32().ShouldBe(0);
        dashboard.GetProperty("scheduledLossExceptions").GetArrayLength().ShouldBe(0);
        dashboard.GetProperty("endingExceptions").GetProperty("count").GetInt32().ShouldBe(0);
        dashboard.GetProperty("unreviewedAlerts").GetProperty("count").GetInt32().ShouldBe(0);
        dashboard.GetProperty("latestRun").ValueKind.ShouldBe(JsonValueKind.Null);
        dashboard.GetProperty("schedule").TryGetProperty("isDailySyncOn", out _).ShouldBeTrue();
    }

    [Fact]
    public async Task GetDashboard_SignedOut_ReturnsUnauthorized()
    {
        using var client = _api.CreateClient();

        var response = await client.GetAsync("/api/admin/dashboard", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    private async Task<(Product Product, PricingRule Rule)> AddPerfumeAtFixedPriceAsync(decimal price)
    {
        var product = await AddProductAsync();
        var rule = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, price, null, null, DateTimeOffset.UtcNow);
        await using var context = _api.CreateDbContext();
        context.PricingRules.Add(rule);
        await context.SaveChangesAsync(Token);
        return (product, rule);
    }

    private async Task<Product> AddProductAsync()
    {
        await using var context = _api.CreateDbContext();
        var brand = Brand.Create("Lattafa", Slug.FromText("lattafa"));
        context.Brands.Add(brand);
        var details = new SupplierProductDetails("https://magnaperfumes.com/asad/", "Asad EDP 100ml", brand.Id, Gender.Men, 100, "Fragancia", true);
        var product = Product.Create(SeedData.MagnaSupplierId, "3001", Slug.FromText("asad"), details, 775m, null, DateTimeOffset.UtcNow);
        context.Products.Add(product);
        await context.SaveChangesAsync(Token);
        return product;
    }
}
