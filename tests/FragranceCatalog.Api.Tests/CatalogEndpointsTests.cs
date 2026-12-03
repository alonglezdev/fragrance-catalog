using System.Net;
using System.Text.Json;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Infrastructure.Persistence;

namespace FragranceCatalog.Api.Tests;

public sealed class CatalogEndpointsTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private const string SupplierUrl = "https://magnaperfumes.com/asad-edp-100ml/";
    private const decimal SupplierCost = 775m;

    private static readonly string[] _forbiddenNameParts = ["cost", "profit", "margin", "supplier", "sourceurl", "rule"];

    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task SearchProducts_WithoutSignIn_ReturnsOk()
    {
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync("/api/catalog/products", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task GetStore_WithoutSignIn_ReturnsNameWithoutTemplate()
    {
        using var client = _api.CreateHttpsClient();

        var store = await client.GetFromJsonAsync<JsonElement>("/api/catalog/store", Token);

        store.GetProperty("storeName").GetString().ShouldBe("Noreli");
        store.TryGetProperty("whatsAppMessageTemplate", out _).ShouldBeFalse();
        store.GetProperty("whatsAppUrl").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task GetProduct_VisibleProduct_ReturnsNoSupplierData()
    {
        var product = await AddProductAsync();
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync($"/api/catalog/products/{product.Slug.Value}", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var body = await response.Content.ReadAsStringAsync(Token);
        var detail = JsonDocument.Parse(body).RootElement;
        detail.GetProperty("price").GetDecimal().ShouldBe(975m);
        PropertyNamesOf(detail).Where(HasForbiddenPart).ShouldBeEmpty();
        body.ShouldNotContain(SupplierUrl);
        body.ShouldNotContain("Magna", Case.Insensitive);
        body.ShouldNotContain(SupplierCost.ToString(System.Globalization.CultureInfo.InvariantCulture));
    }

    [Fact]
    public async Task GetProduct_UnknownSlug_ReturnsProblemWithCode()
    {
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync("/api/catalog/products/does-not-exist", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        response.Content.Headers.ContentType!.MediaType.ShouldBe("application/problem+json");
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe("ProductNotFound");
    }

    private static bool HasForbiddenPart(string name) =>
        _forbiddenNameParts.Any(part => name.Contains(part, StringComparison.OrdinalIgnoreCase));

    private static IEnumerable<string> PropertyNamesOf(JsonElement element) => element.ValueKind switch
    {
        JsonValueKind.Object => element.EnumerateObject().SelectMany(property => PropertyNamesOf(property.Value).Prepend(property.Name)),
        JsonValueKind.Array => element.EnumerateArray().SelectMany(PropertyNamesOf),
        _ => [],
    };

    private async Task<Product> AddProductAsync()
    {
        await using var context = _api.CreateDbContext();
        var brand = Brand.Create("Lattafa", Slug.FromText("Lattafa"));
        var details = new SupplierProductDetails(SupplierUrl, "Asad EDP 100ml", brand.Id, Gender.Men, 100, "Fragancia", true);
        var product = Product.Create(SeedData.MagnaSupplierId, "1001", Slug.FromText("asad-edp-100ml"), details, SupplierCost, null, DateTimeOffset.UtcNow);
        context.Brands.Add(brand);
        context.Products.Add(product);
        await context.SaveChangesAsync(Token);
        return product;
    }
}
