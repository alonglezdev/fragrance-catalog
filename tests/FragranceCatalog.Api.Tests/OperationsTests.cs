using System.Net;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Api.Tests;

public sealed class OperationsTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private const string ProxyAddress = "10.0.0.1";
    private const string LoginPath = "/api/auth/login";

    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task Health_DatabaseReachable_ReturnsHealthyWithoutSignIn()
    {
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync("/health", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        (await response.Content.ReadAsStringAsync(Token)).ShouldBe("Healthy");
    }

    [Fact]
    public async Task LoginLimit_BehindKnownProxy_CountsEachForwardedClientApart()
    {
        await using var behindProxy = BehindProxy(isProxyTrusted: true);
        using var client = behindProxy.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
        await ExhaustLoginLimitAsync(client, "203.0.113.10");

        var otherClient = await FailedLoginFromAsync(client, "203.0.113.20");

        otherClient.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task LoginLimit_ProxyNotTrusted_IgnoresForwardedHeader()
    {
        await using var behindProxy = BehindProxy(isProxyTrusted: false);
        using var client = behindProxy.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
        await ExhaustLoginLimitAsync(client, "203.0.113.10");

        var spoofedClient = await FailedLoginFromAsync(client, "203.0.113.20");

        spoofedClient.StatusCode.ShouldBe(HttpStatusCode.TooManyRequests);
    }

    private WebApplicationFactory<Program> BehindProxy(bool isProxyTrusted) => _api.WithWebHostBuilder(builder =>
    {
        if (isProxyTrusted)
        {
            builder.UseSetting("ReverseProxy:KnownProxies:0", ProxyAddress);
        }

        builder.ConfigureTestServices(services => services.AddSingleton<IStartupFilter>(new RemoteAddressStartupFilter(IPAddress.Parse(ProxyAddress))));
    });

    private static async Task ExhaustLoginLimitAsync(HttpClient client, string clientAddress)
    {
        HttpResponseMessage response;
        do
        {
            response = await FailedLoginFromAsync(client, clientAddress);
        }
        while (response.StatusCode != HttpStatusCode.TooManyRequests);
    }

    private static async Task<HttpResponseMessage> FailedLoginFromAsync(HttpClient client, string clientAddress)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, LoginPath)
        {
            Content = JsonContent.Create(new { Email = "nobody@example.com", Password = "wrong" }),
        };
        request.Headers.Add("X-Forwarded-For", clientAddress);
        return await client.SendAsync(request, Token);
    }
}
