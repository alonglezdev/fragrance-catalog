using System.Net;
using System.Net.Http.Json;
using System.Reflection;
using System.Text.Json;
using FragranceCatalog.Api.Authentication;
using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Products;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Store;
using FragranceCatalog.Domain.Sync;
using Microsoft.AspNetCore.Hosting;

namespace FragranceCatalog.Api.Tests;

public sealed class ApiReferenceTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Theory]
    [InlineData("/openapi/v1.json")]
    [InlineData("/scalar/v1")]
    public async Task ApiReference_OutsideDevelopment_IsNotPublished(string path)
    {
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync(path, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
    }

    [Theory]
    [InlineData("/openapi/v1.json")]
    [InlineData("/scalar/v1")]
    public async Task ApiReference_InDevelopment_IsPublished(string path)
    {
        await using var development = _api.WithWebHostBuilder(builder => builder.UseEnvironment("Development"));
        using var client = development.CreateClient(new() { BaseAddress = new Uri("https://localhost") });

        var response = await client.GetAsync(path, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task OpenApiDocument_ErrorCodeEnum_ListsEveryCodeOnceAndInOrder()
    {
        var document = await GetDevelopmentDocumentAsync();

        var codes = ErrorCodes(document);

        codes.ShouldBe(codes.Distinct().Order(StringComparer.Ordinal).ToList());
    }

    [Fact]
    public async Task OpenApiDocument_ErrorCodeEnum_FollowsTheNamingConvention()
    {
        var domainEnums = typeof(PricingRule).Assembly.GetExportedTypes()
            .Where(type => type.IsEnum && type.Name.EndsWith("ErrorCode", StringComparison.Ordinal))
            .ToList();
        var errorClasses = new[] { typeof(Error).Assembly, typeof(Program).Assembly }
            .SelectMany(assembly => assembly.GetTypes())
            .Where(type => type.IsClass && type.Name.EndsWith("Errors", StringComparison.Ordinal))
            .ToList();
        var expectedCodes = domainEnums.SelectMany(Enum.GetNames)
            .Concat(errorClasses.SelectMany(type => type.GetFields(BindingFlags.Public | BindingFlags.Static))
                .Where(field => field.IsLiteral && field.FieldType == typeof(string))
                .Select(field => (string)field.GetRawConstantValue()!))
            .Distinct()
            .ToList();

        var codes = ErrorCodes(await GetDevelopmentDocumentAsync());

        domainEnums.Select(type => type.Name).ShouldBe(
            [nameof(PriceRangeErrorCode), nameof(PricingRuleErrorCode), nameof(PricingSettingsErrorCode), nameof(StoreSettingsErrorCode), nameof(SyncSettingsErrorCode)],
            ignoreOrder: true);
        errorClasses.Select(type => type.Name).ShouldBe(
            [nameof(AlertErrors), nameof(CatalogErrors), nameof(PricingErrors), nameof(ProductErrors), nameof(SyncErrors), nameof(AuthenticationErrors)],
            ignoreOrder: true);
        codes.ShouldBe(expectedCodes, ignoreOrder: true);
        codes.ShouldContain(AuthenticationErrors.TooManyLoginAttempts);
        codes.ShouldContain(nameof(PriceRangeErrorCode.RangesHaveGap));
    }

    [Fact]
    public async Task OpenApiDocument_NumericProperties_AreOnlyNumbers()
    {
        var document = await GetDevelopmentDocumentAsync();

        var status = Schema(document, "ApiProblemDetails").GetProperty("properties").GetProperty("status");

        status.GetProperty("type").GetString().ShouldBe("integer");
        document.GetRawText().ShouldNotContain("\"pattern\"");
    }

    [Fact]
    public async Task OpenApiDocument_ProblemError_DescribesCodeWithTheEnumAndValueAndPosition()
    {
        var document = await GetDevelopmentDocumentAsync();

        var properties = Schema(document, "ProblemError").GetProperty("properties");

        properties.GetProperty("code").GetProperty("$ref").GetString().ShouldBe("#/components/schemas/ApiErrorCode");
        properties.TryGetProperty("value", out _).ShouldBeTrue();
        properties.TryGetProperty("position", out _).ShouldBeTrue();
        var problemDetails = Schema(document, "ApiProblemDetails");
        problemDetails.GetProperty("properties").GetProperty("errors").GetProperty("items").GetProperty("$ref").GetString().ShouldBe("#/components/schemas/ProblemError");
        problemDetails.GetProperty("required").EnumerateArray().Select(name => name.GetString()).ShouldNotContain("errors");
    }

    [Theory]
    [InlineData("/api/admin/pricing/preview", "post", new[] { "400", "401", "404", "409" })]
    [InlineData("/api/admin/sync", "post", new[] { "401", "409" })]
    [InlineData("/api/catalog/products", "get", new[] { "400" })]
    [InlineData("/api/catalog/products/{slug}", "get", new[] { "404" })]
    [InlineData("/api/auth/login", "post", new[] { "401", "429" })]
    public async Task OpenApiDocument_EndpointWithErrors_DocumentsEachProblemResponse(string path, string method, string[] statusCodes)
    {
        var document = await GetDevelopmentDocumentAsync();

        var responses = document.GetProperty("paths").GetProperty(path).GetProperty(method).GetProperty("responses");

        foreach (var statusCode in statusCodes)
        {
            responses.GetProperty(statusCode).GetProperty("content").GetProperty("application/problem+json").GetProperty("schema").GetProperty("$ref").GetString()
                .ShouldBe("#/components/schemas/ApiProblemDetails");
        }
    }

    private static List<string> ErrorCodes(JsonElement document) =>
        Schema(document, "ApiErrorCode").GetProperty("enum").EnumerateArray().Select(code => code.GetString()!).ToList();

    private static JsonElement Schema(JsonElement document, string name) => document.GetProperty("components").GetProperty("schemas").GetProperty(name);

    private async Task<JsonElement> GetDevelopmentDocumentAsync()
    {
        await using var development = _api.WithWebHostBuilder(builder => builder.UseEnvironment("Development"));
        using var client = development.CreateClient(new() { BaseAddress = new Uri("https://localhost") });
        return await client.GetFromJsonAsync<JsonElement>("/openapi/v1.json", Token);
    }
}
