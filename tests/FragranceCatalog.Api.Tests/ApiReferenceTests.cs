using System.Net;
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
}
