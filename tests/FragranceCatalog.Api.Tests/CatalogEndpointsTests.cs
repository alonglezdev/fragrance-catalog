using System.Net;
using System.Text.Json;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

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
    public async Task SearchProducts_WordsOfBrandAndNameWithoutAccents_ReturnsProductWithoutBrandInItsDisplayName()
    {
        await AddProductAsync("Carolina Herrera", "Carolina Herrera 212 VIP Rosé EDP 100ml Dama", "2001");
        await AddProductAsync("Carolina Herrera", "Carolina Herrera Good Girl EDP 100ml Dama", "2002");
        using var client = _api.CreateHttpsClient();

        var page = await client.GetFromJsonAsync<JsonElement>("/api/catalog/products?search=rose%20herrera%20212", Token);

        var item = page.GetProperty("items").EnumerateArray().ShouldHaveSingleItem();
        item.GetProperty("name").GetString().ShouldBe("Carolina Herrera 212 VIP Rosé EDP 100ml Dama");
        item.GetProperty("displayName").GetString().ShouldBe("212 VIP Rosé EDP");
    }

    [Fact]
    public async Task SearchProducts_GiftSet_ReturnsItsTitlePieceCountAndPieces()
    {
        await AddProductAsync("Carolina Herrera", "212 Heroes Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 100ml + Miniatura 10ml", "2003");
        using var client = _api.CreateHttpsClient();

        var page = await client.GetFromJsonAsync<JsonElement>("/api/catalog/products?search=heroes%20estuche", Token);

        var item = page.GetProperty("items").EnumerateArray().ShouldHaveSingleItem();
        item.GetProperty("displayName").GetString().ShouldBe("212 Heroes EDP");
        item.GetProperty("isGiftSet").GetBoolean().ShouldBeTrue();
        item.GetProperty("pieceCount").GetInt32().ShouldBe(3);
        StringsOf(item.GetProperty("pieces")).ShouldBe(["EDP 80ml", "Locion Corporal 100ml", "Miniatura 10ml"]);
    }

    [Fact]
    public async Task SearchProducts_GiftSetOnly_ReturnsOnlyGiftSets()
    {
        await AddProductAsync("Carolina Herrera", "212 Heroes Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 100ml + Miniatura 10ml", "2004");
        await AddProductAsync("Carolina Herrera", "Carolina Herrera Good Girl EDP 100ml Dama", "2005");
        using var client = _api.CreateHttpsClient();

        var page = await client.GetFromJsonAsync<JsonElement>("/api/catalog/products?isGiftSetOnly=true", Token);

        var item = page.GetProperty("items").EnumerateArray().ShouldHaveSingleItem();
        item.GetProperty("isGiftSet").GetBoolean().ShouldBeTrue();
        page.GetProperty("totalCount").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task GetProduct_DescriptionWithNotes_ReturnsFamilyAndNotesApart()
    {
        var product = await AddProductAsync(
            "Carolina Herrera",
            "212 Heroes EDP 100ml Dama",
            "3001",
            "Es una fragancia femenina.\nDetalles del producto:\n\nFamilia olfativa: Floral Frutal\nNotas de salida: Frambuesa, mandarina\n" +
            "Notas de corazón: Jazmín\nNotas de fondo: Cedro, sándalo y almizcle\nPresentación: 100 ml");
        using var client = _api.CreateHttpsClient();

        var detail = await client.GetFromJsonAsync<JsonElement>($"/api/catalog/products/{product.Slug.Value}", Token);

        detail.GetProperty("family").GetString().ShouldBe("Floral Frutal");
        StringsOf(detail.GetProperty("topNotes")).ShouldBe(["Frambuesa", "Mandarina"]);
        StringsOf(detail.GetProperty("heartNotes")).ShouldBe(["Jazmín"]);
        StringsOf(detail.GetProperty("baseNotes")).ShouldBe(["Cedro", "Sándalo", "Almizcle"]);
        detail.GetProperty("description").GetString().ShouldBe("Es una fragancia femenina.\nPresentación: 100 ml");
    }

    [Fact]
    public async Task ListRelatedProducts_VisibleProduct_ReturnsTheSameBrandWithoutSupplierData()
    {
        var viewed = await AddProductAsync("Carolina Herrera", "212 Heroes EDP 100ml Dama", "4001");
        await AddProductAsync("Carolina Herrera", "Good Girl EDP 100ml Dama", "4002");
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync($"/api/catalog/products/{viewed.Slug.Value}/related", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var related = JsonDocument.Parse(await response.Content.ReadAsStringAsync(Token)).RootElement;
        related.EnumerateArray().ShouldHaveSingleItem().GetProperty("name").GetString().ShouldBe("Good Girl EDP 100ml Dama");
        PropertyNamesOf(related).Where(HasForbiddenPart).ShouldBeEmpty();
    }

    [Fact]
    public async Task ListRelatedProducts_UnknownSlug_ReturnsNotFound()
    {
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync("/api/catalog/products/does-not-exist/related", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task GetStore_WithoutSignIn_ReturnsNameWithoutTemplate()
    {
        using var client = _api.CreateHttpsClient();

        var store = await client.GetFromJsonAsync<JsonElement>("/api/catalog/store", Token);

        store.GetProperty("storeName").GetString().ShouldBe("Noreli");
        store.TryGetProperty("whatsAppMessageTemplate", out _).ShouldBeFalse();
        store.GetProperty("whatsAppUrl").ValueKind.ShouldBe(JsonValueKind.Null);
        store.GetProperty("whatsAppNumber").ValueKind.ShouldBe(JsonValueKind.Null);
        store.GetProperty("instagramUrl").ValueKind.ShouldBe(JsonValueKind.Null);
        store.GetProperty("facebookUrl").ValueKind.ShouldBe(JsonValueKind.Null);
        store.GetProperty("businessHours").ValueKind.ShouldBe(JsonValueKind.Null);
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

    [Fact]
    public async Task ListNewArrivals_FirstLoadOnly_ReturnsEmptyList()
    {
        await AddProductAsync("Lattafa", "Asad EDP 100ml", "3001");
        await AddProductAsync("Lattafa", "Yara EDP 100ml", "3002");
        await AddSucceededSyncAsync(DateTimeOffset.UtcNow);
        using var client = _api.CreateHttpsClient();

        var products = await client.GetFromJsonAsync<JsonElement>("/api/catalog/products/new", Token);

        products.GetArrayLength().ShouldBe(0);
    }

    [Fact]
    public async Task ListNewArrivals_ProductAddedAfterFirstSync_ReturnsItWithoutSupplierData()
    {
        await AddSucceededSyncAsync(DateTimeOffset.UtcNow.AddDays(-1));
        await AddProductAsync("Lattafa", "Asad EDP 100ml", "3003");
        using var client = _api.CreateHttpsClient();

        var products = await client.GetFromJsonAsync<JsonElement>("/api/catalog/products/new", Token);

        var item = products.EnumerateArray().ShouldHaveSingleItem();
        item.GetProperty("name").GetString().ShouldBe("Asad EDP 100ml");
        item.GetProperty("brandSlug").GetString().ShouldBe("lattafa");
        PropertyNamesOf(products).Where(HasForbiddenPart).ShouldBeEmpty();
    }

    [Fact]
    public async Task ListPopularBrands_BrandsWithProducts_ReturnsThemByProductCount()
    {
        await AddProductAsync("Armaf", "Club de Nuit EDT 105ml", "4001");
        await AddProductAsync("Lattafa", "Asad EDP 100ml", "4002");
        await AddProductAsync("Lattafa", "Yara EDP 100ml", "4003");
        using var client = _api.CreateHttpsClient();

        var brands = await client.GetFromJsonAsync<JsonElement>("/api/catalog/brands/popular", Token);

        brands.EnumerateArray()
            .Select(brand => (brand.GetProperty("slug").GetString(), brand.GetProperty("name").GetString(), brand.GetProperty("productCount").GetInt32()))
            .ShouldBe([("lattafa", "Lattafa", 2), ("armaf", "Armaf", 1)]);
    }

    private static bool HasForbiddenPart(string name) =>
        _forbiddenNameParts.Any(part => name.Contains(part, StringComparison.OrdinalIgnoreCase));

    private static IEnumerable<string> PropertyNamesOf(JsonElement element) => element.ValueKind switch
    {
        JsonValueKind.Object => element.EnumerateObject().SelectMany(property => PropertyNamesOf(property.Value).Prepend(property.Name)),
        JsonValueKind.Array => element.EnumerateArray().SelectMany(PropertyNamesOf),
        _ => [],
    };

    private Task<Product> AddProductAsync() => AddProductAsync("Lattafa", "Asad EDP 100ml", "1001");

    private static List<string?> StringsOf(JsonElement array) => array.EnumerateArray().Select(item => item.GetString()).ToList();

    private async Task AddSucceededSyncAsync(DateTimeOffset finishedAt)
    {
        var run = SyncRun.Start(SyncTrigger.Manual, finishedAt.AddMinutes(-15));
        run.Complete(new SyncChangeCounts(0, 0, 0, 0), finishedAt);
        await using var context = _api.CreateDbContext();
        context.SyncRuns.Add(run);
        await context.SaveChangesAsync(Token);
    }

    private async Task<Product> AddProductAsync(string brandName, string name, string supplierProductId, string description = "Fragancia")
    {
        await using var context = _api.CreateDbContext();
        var brand = await context.Brands.SingleOrDefaultAsync(existing => existing.Name == brandName, Token);
        if (brand is null)
        {
            brand = Brand.Create(brandName, Slug.FromText(brandName));
            context.Brands.Add(brand);
        }

        var details = new SupplierProductDetails(SupplierUrl, name, brand.Id, Gender.Women, 100, description, true);
        var product = Product.Create(SeedData.MagnaSupplierId, supplierProductId, Slug.FromText(name), details, SupplierCost, null, DateTimeOffset.UtcNow);
        context.Products.Add(product);
        await context.SaveChangesAsync(Token);
        return product;
    }
}
