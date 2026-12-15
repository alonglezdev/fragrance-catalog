using System.Net;
using System.Text.Json;

namespace FragranceCatalog.Api.Tests;

public sealed class AdminSettingsEndpointsTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task UpdateSyncSettings_ValuesOutOfRange_ReturnsValidationProblemWithEveryCode()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);
        var values = new
        {
            IsDailySyncEnabled = true,
            DailySyncTime = "04:00:00",
            FailureThresholdPercent = 0,
            DelayBetweenRequestsMs = 1000,
            RequestTimeoutSeconds = 30,
        };

        var response = await client.PutAsJsonAsync("/api/admin/settings/sync", values, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        response.Content.Headers.ContentType!.MediaType.ShouldBe("application/problem+json");
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("status").GetInt32().ShouldBe(400);
        var codes = problem.GetProperty("errors").EnumerateArray().Select(error => error.GetProperty("code").GetString()).ToList();
        codes.ShouldBe(["FailureThresholdPercentOutOfRange"]);
    }

    [Fact]
    public async Task UpdateStoreSettings_ValidValues_ReturnsSavedSettingsAndPublicStoreShowsWhatsApp()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);
        var values = new { StoreName = "Mi Tienda", WhatsAppNumber = "+52 33 1234 5678", WhatsAppMessageTemplate = "Hola {product}" };

        var response = await client.PutAsJsonAsync("/api/admin/settings/store", values, Token);
        var publicStore = await client.GetFromJsonAsync<JsonElement>("/api/catalog/store", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var saved = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        saved.GetProperty("whatsAppNumber").GetString().ShouldBe("523312345678");
        publicStore.GetProperty("storeName").GetString().ShouldBe("Mi Tienda");
        publicStore.GetProperty("hasWhatsApp").GetBoolean().ShouldBeTrue();
        publicStore.GetProperty("whatsAppUrl").GetString().ShouldBe("https://wa.me/523312345678");
        publicStore.GetProperty("whatsAppNumber").GetString().ShouldBe("523312345678");
    }

    [Fact]
    public async Task UpdateStoreSettings_PublicContact_IsSavedAndPublicStoreShowsItWithBlankAsNull()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);
        var values = new
        {
            StoreName = "Noreli",
            WhatsAppNumber = "",
            WhatsAppMessageTemplate = "Hola {product}",
            InstagramUrl = "https://www.instagram.com/noreli",
            FacebookUrl = "",
            BusinessHours = "Lunes a sábado de 10 a 7",
        };

        using var anonymousClient = _api.CreateHttpsClient();

        var response = await client.PutAsJsonAsync("/api/admin/settings/store", values, Token);
        var adminStore = await client.GetFromJsonAsync<JsonElement>("/api/admin/settings/store", Token);
        var publicStore = await anonymousClient.GetFromJsonAsync<JsonElement>("/api/catalog/store", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        adminStore.GetProperty("instagramUrl").GetString().ShouldBe("https://www.instagram.com/noreli");
        adminStore.GetProperty("facebookUrl").ValueKind.ShouldBe(JsonValueKind.Null);
        publicStore.GetProperty("instagramUrl").GetString().ShouldBe("https://www.instagram.com/noreli");
        publicStore.GetProperty("facebookUrl").ValueKind.ShouldBe(JsonValueKind.Null);
        publicStore.GetProperty("businessHours").GetString().ShouldBe("Lunes a sábado de 10 a 7");
    }

    [Fact]
    public async Task UpdateStoreSettings_InvalidPublicContact_ReturnsValidationProblemWithEveryCodeAndChangesNothing()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);
        var values = new
        {
            StoreName = "Noreli",
            WhatsAppNumber = "",
            WhatsAppMessageTemplate = "Hola {product}",
            InstagramUrl = "http://instagram.com/noreli",
            FacebookUrl = "https://example.com/noreli",
            BusinessHours = new string('a', 81),
        };

        var response = await client.PutAsJsonAsync("/api/admin/settings/store", values, Token);
        var publicStore = await client.GetFromJsonAsync<JsonElement>("/api/catalog/store", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        response.Content.Headers.ContentType!.MediaType.ShouldBe("application/problem+json");
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        var errors = problem.GetProperty("errors").EnumerateArray().ToList();
        errors.Select(error => error.GetProperty("code").GetString()).ShouldBe(["InvalidInstagramUrl", "InvalidFacebookUrl", "BusinessHoursTooLong"]);
        errors[0].GetProperty("value").GetString().ShouldBe("http://instagram.com/noreli");
        publicStore.GetProperty("instagramUrl").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task GetPricingSettings_SignedIn_ReturnsEnumsAsText()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var settings = await client.GetFromJsonAsync<JsonElement>("/api/admin/settings/pricing", Token);

        settings.GetProperty("activeBaseStrategy").GetString().ShouldBe("Ranges");
        settings.GetProperty("roundingMode").GetString().ShouldBe("None");
        settings.GetProperty("basePercent").ValueKind.ShouldBe(JsonValueKind.Number);
    }

    [Fact]
    public async Task UpdatePricingSettings_NumberSentAsText_IsRejectedAndChangesNothing()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);
        var values = new { ActiveBaseStrategy = "Percent", BasePercent = "12", RoundingMode = "None", MinProfit = 100, CostChangeAlertPercent = 15 };

        var response = await client.PutAsJsonAsync("/api/admin/settings/pricing", values, Token);
        var settings = await client.GetFromJsonAsync<JsonElement>("/api/admin/settings/pricing", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        settings.GetProperty("activeBaseStrategy").GetString().ShouldBe("Ranges");
    }
}
