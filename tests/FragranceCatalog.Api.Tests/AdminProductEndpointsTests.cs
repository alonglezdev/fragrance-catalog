using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Api.Tests;

public sealed class AdminProductEndpointsTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task ChangeInBatch_HideTwoProducts_HidesBothInOneRequest()
    {
        var products = await AddProductsAsync(2);
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/products/batch", new { productIds = products.Select(product => product.Id), action = "Hide" }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var result = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        result.GetProperty("changedCount").GetInt32().ShouldBe(2);
        result.GetProperty("unchangedCount").GetInt32().ShouldBe(0);
        (await StoredAsync(products)).ShouldAllBe(product => product.IsHidden);
    }

    [Fact]
    public async Task ChangeInBatch_OneProductDoesNotExist_ReturnsNotFoundAtItsPositionAndChangesNothing()
    {
        var products = await AddProductsAsync(1);
        var missingId = Guid.CreateVersion7();
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/products/batch", new { productIds = new[] { products[0].Id, missingId }, action = "Feature" }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        var error = (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("errors").EnumerateArray().ShouldHaveSingleItem();
        error.GetProperty("code").GetString().ShouldBe("ProductNotFound");
        error.GetProperty("value").GetString().ShouldBe(missingId.ToString());
        error.GetProperty("position").GetInt32().ShouldBe(1);
        (await StoredAsync(products)).ShouldAllBe(product => !product.IsFeatured);
    }

    [Fact]
    public async Task ChangeInBatch_TooManyProducts_ReturnsBadRequestWithTheLimit()
    {
        var productIds = Enumerable.Range(0, 101).Select(_ => Guid.CreateVersion7());
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/products/batch", new { productIds, action = "Hide" }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        var error = (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("errors").EnumerateArray().ShouldHaveSingleItem();
        error.GetProperty("code").GetString().ShouldBe("ProductBatchTooLarge");
        error.GetProperty("value").GetString().ShouldBe("100");
    }

    [Fact]
    public async Task ChangeInBatch_NoProducts_ReturnsBadRequest()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsJsonAsync("/api/admin/products/batch", new { productIds = Array.Empty<Guid>(), action = "Show" }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await response.Content.ReadFromJsonAsync<JsonElement>(Token)).GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe("EmptyProductBatch");
    }

    [Fact]
    public async Task ChangeInBatch_SignedOut_ReturnsUnauthorized()
    {
        using var client = _api.CreateClient();

        var response = await client.PostAsJsonAsync("/api/admin/products/batch", new { productIds = new[] { Guid.CreateVersion7() }, action = "Hide" }, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task ListProducts_PausedProductException_ReportsItToEdit()
    {
        var product = (await AddProductsAsync(1))[0];
        var rule = PricingRule.ForProduct(product.Id, PriceAction.FixedPrice, 1500m, null, null, DateTimeOffset.UtcNow);
        rule.Deactivate();
        await using (var context = _api.CreateDbContext())
        {
            context.PricingRules.Add(rule);
            await context.SaveChangesAsync(Token);
        }

        using var client = await _api.CreateSignedInClientAsync(Token);

        var products = await client.GetFromJsonAsync<JsonElement>("/api/admin/products", Token);

        var listed = products.EnumerateArray().ShouldHaveSingleItem();
        listed.GetProperty("productExceptionId").GetGuid().ShouldBe(rule.Id);
        listed.GetProperty("appliedRuleType").GetString().ShouldBe("BaseRange");
    }

    private async Task<List<Product>> AddProductsAsync(int count)
    {
        await using var context = _api.CreateDbContext();
        var brand = Brand.Create("Lattafa", Slug.FromText("lattafa"));
        context.Brands.Add(brand);
        var products = Enumerable.Range(1, count).Select(index =>
        {
            var details = new SupplierProductDetails($"https://magnaperfumes.com/p{index}/", $"Asad {index} EDP 100ml", brand.Id, Gender.Men, 100, "Fragancia", true);
            return Product.Create(SeedData.MagnaSupplierId, $"100{index}", Slug.FromText($"asad-{index}"), details, 775m, null, DateTimeOffset.UtcNow);
        }).ToList();
        context.Products.AddRange(products);
        await context.SaveChangesAsync(Token);
        return products;
    }

    private async Task<List<Product>> StoredAsync(IEnumerable<Product> products)
    {
        var ids = products.Select(product => product.Id).ToList();
        await using var context = _api.CreateDbContext();
        return await context.Products.AsNoTracking().Where(product => ids.Contains(product.Id)).ToListAsync(Token);
    }
}
