using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Api.Tests;

public sealed class AdminAlertEndpointsTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task GetAlerts_LowProfitUnderException_ReportsPriceProfitAndTheException()
    {
        var (product, rule) = await AddLowProfitProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);

        var alerts = await client.GetFromJsonAsync<JsonElement>("/api/admin/pricing/alerts", Token);

        var alert = alerts.GetProperty("lowProfit").EnumerateArray().ShouldHaveSingleItem();
        alert.GetProperty("productId").GetGuid().ShouldBe(product.Id);
        alert.GetProperty("displayName").GetString().ShouldBe("Asad EDP");
        alert.GetProperty("gender").GetString().ShouldBe(product.Gender.ToString());
        alert.GetProperty("salePrice").GetDecimal().ShouldBe(800m);
        alert.GetProperty("profit").GetDecimal().ShouldBe(25m);
        alert.GetProperty("appliedRuleType").GetString().ShouldBe("ProductRule");
        alert.GetProperty("appliedRuleId").GetGuid().ShouldBe(rule.Id);
        alert.GetProperty("review").ValueKind.ShouldBe(JsonValueKind.Null);
        alerts.GetProperty("pendingCount").GetInt32().ShouldBe(1);
        alerts.GetProperty("minProfit").GetDecimal().ShouldBe(PricingSettings.DefaultMinProfit);
        alerts.GetProperty("costChangeAlertPercent").GetInt32().ShouldBe(PricingSettings.DefaultCostChangeAlertPercent);
    }

    [Fact]
    public async Task ReviewAlerts_PendingAlert_KeepsTheReviewerAndLowersTheCountOfListAndCounterAlike()
    {
        var (product, _) = await AddLowProfitProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);
        (await CountAsync(client)).ShouldBe(1);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/alerts/reviews", new { alerts = new[] { new { productId = product.Id, kind = "LowProfit" } } }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("pendingCount").GetInt32().ShouldBe(0);
        (await CountAsync(client)).ShouldBe(0);
        var alerts = await client.GetFromJsonAsync<JsonElement>("/api/admin/pricing/alerts", Token);
        alerts.GetProperty("pendingCount").GetInt32().ShouldBe(0);
        var review = alerts.GetProperty("lowProfit")[0].GetProperty("review");
        review.GetProperty("reviewedBy").GetString().ShouldBe(CatalogApiFactory.AdminName);
    }

    [Fact]
    public async Task UndoReviews_ReviewedAlert_CountsItAsPendingAgainInListAndCounter()
    {
        var (product, _) = await AddLowProfitProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);
        var request = new { alerts = new[] { new { productId = product.Id, kind = "LowProfit" } } };
        await client.PostAsJsonAsync("/api/admin/pricing/alerts/reviews", request, Token);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/alerts/reviews/undo", request, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("pendingCount").GetInt32().ShouldBe(1);
        (await CountAsync(client)).ShouldBe(1);
        var alerts = await client.GetFromJsonAsync<JsonElement>("/api/admin/pricing/alerts", Token);
        alerts.GetProperty("lowProfit")[0].GetProperty("review").ValueKind.ShouldBe(JsonValueKind.Null);
        await using var context = _api.CreateDbContext();
        (await context.AlertReviews.CountAsync(Token)).ShouldBe(0);
    }

    [Fact]
    public async Task UndoReviews_NoAlerts_ReturnsBadRequest()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/alerts/reviews/undo", new { alerts = Array.Empty<object>() }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task ReviewAlerts_ProfitChangesAfterReview_CountsTheAlertAgain()
    {
        var (product, rule) = await AddLowProfitProductAsync();
        using var client = await _api.CreateSignedInClientAsync(Token);
        await client.PostAsJsonAsync("/api/admin/pricing/alerts/reviews", new { alerts = new[] { new { productId = product.Id, kind = "LowProfit" } } }, Token);

        await using (var context = _api.CreateDbContext())
        {
            var stored = await context.PricingRules.SingleAsync(candidate => candidate.Id == rule.Id, Token);
            stored.Update(PriceAction.FixedPrice, 790m, null, null, showAsOffer: false);
            await context.SaveChangesAsync(Token);
        }

        (await CountAsync(client)).ShouldBe(1);
    }

    [Fact]
    public async Task ReviewAlerts_AlertThatDoesNotExist_ReturnsNotFoundAtItsPosition()
    {
        var (product, _) = await AddLowProfitProductAsync();
        var missing = Guid.CreateVersion7();
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync(
            "/api/admin/pricing/alerts/reviews",
            new { alerts = new[] { new { productId = product.Id, kind = "LowProfit" }, new { productId = missing, kind = "CostChange" } } },
            Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        var error = (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("errors").EnumerateArray().ShouldHaveSingleItem();
        error.GetProperty("code").GetString().ShouldBe("AlertNotFound");
        error.GetProperty("position").GetInt32().ShouldBe(1);
        (await CountAsync(client)).ShouldBe(1);
    }

    [Fact]
    public async Task ReviewAlerts_NoAlerts_ReturnsBadRequest()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/pricing/alerts/reviews", new { alerts = Array.Empty<object>() }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe("EmptyAlertReview");
    }

    [Fact]
    public async Task CountAlerts_SignedOut_ReturnsUnauthorized()
    {
        using var client = _api.CreateClient();

        var response = await client.GetAsync("/api/admin/pricing/alerts/count", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    private static async Task<int> CountAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>("/api/admin/pricing/alerts/count", Token)).GetProperty("pendingCount").GetInt32();

    private async Task<(Product Product, PricingRule Rule)> AddLowProfitProductAsync()
    {
        await using var context = _api.CreateDbContext();
        var brand = Brand.Create("Lattafa", Slug.FromText("lattafa"));
        context.Brands.Add(brand);
        var details = new SupplierProductDetails("https://magnaperfumes.com/asad/", "Asad EDP 100ml", brand.Id, Gender.Men, 100, "Fragancia", true);
        var product = Product.Create(SeedData.MagnaSupplierId, "2001", Slug.FromText("asad"), details, 775m, null, DateTimeOffset.UtcNow);
        context.Products.Add(product);
        var rule = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 800m, null, null, DateTimeOffset.UtcNow);
        context.PricingRules.Add(rule);
        await context.SaveChangesAsync(Token);
        return (product, rule);
    }
}
