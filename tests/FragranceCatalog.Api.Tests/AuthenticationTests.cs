using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace FragranceCatalog.Api.Tests;

public sealed class AuthenticationTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private CatalogApiFactory _api = null!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => _api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

    public async ValueTask DisposeAsync() => await _api.DisposeAsync();

    [Theory]
    [InlineData("/api/admin/settings/sync")]
    [InlineData("/api/admin/products")]
    [InlineData("/api/admin/brands")]
    [InlineData("/api/admin/sync/runs")]
    [InlineData("/hangfire")]
    public async Task AdminEndpoint_WithoutSignIn_ReturnsUnauthorized(string path)
    {
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync(path, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Theory]
    [InlineData("/api/admin/settings/sync")]
    [InlineData("/api/admin/pricing")]
    [InlineData("/api/admin/brands")]
    [InlineData("/api/admin/sync/runs")]
    [InlineData("/hangfire")]
    public async Task AdminEndpoint_SignedIn_ReturnsOk(string path)
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.GetAsync(path, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Login_WrongPassword_ReturnsUnauthorizedProblemAndNoAccess()
    {
        using var client = _api.CreateHttpsClient();

        var login = await client.PostAsJsonAsync("/api/auth/login", new { Email = CatalogApiFactory.AdminEmail, Password = "wrong" }, Token);
        var admin = await client.GetAsync("/api/admin/settings/sync", Token);

        login.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
        var problem = await login.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe("InvalidCredentials");
        admin.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Login_RememberMe_IssuesPersistentLaxCookie()
    {
        using var client = _api.CreateHttpsClient();

        var response = await LoginAsync(client, rememberMe: true);

        response.StatusCode.ShouldBe(HttpStatusCode.NoContent);
        var cookie = AuthenticationCookieOf(response);
        cookie.ShouldContain("expires=", Case.Insensitive);
        cookie.ShouldContain("samesite=lax", Case.Insensitive);
        cookie.ShouldContain("secure", Case.Insensitive);
        cookie.ShouldContain("httponly", Case.Insensitive);
    }

    [Fact]
    public async Task Login_WithoutRememberMe_IssuesSessionCookie()
    {
        using var client = _api.CreateHttpsClient();

        var response = await LoginAsync(client, rememberMe: false);

        response.StatusCode.ShouldBe(HttpStatusCode.NoContent);
        var cookie = AuthenticationCookieOf(response);
        cookie.ShouldNotContain("expires=", Case.Insensitive);
        cookie.ShouldNotContain("max-age=", Case.Insensitive);
        cookie.ShouldContain("samesite=lax", Case.Insensitive);
    }

    [Fact]
    public void CookieOptions_Configured_LastThirtyDaysWithSlidingExpiration()
    {
        var options = _api.Services.GetRequiredService<IOptionsMonitor<CookieAuthenticationOptions>>().Get(IdentityConstants.ApplicationScheme);

        options.ExpireTimeSpan.ShouldBe(TimeSpan.FromDays(30));
        options.SlidingExpiration.ShouldBeTrue();
        options.Cookie.SameSite.ShouldBe(SameSiteMode.Lax);
    }

    [Fact]
    public async Task Login_EleventhAttemptInAMinute_ReturnsTooManyRequestsProblem()
    {
        using var client = _api.CreateHttpsClient();
        var credentials = new { Email = "nobody@example.com", Password = "wrong" };
        for (var attempt = 1; attempt <= 10; attempt++)
        {
            var allowed = await client.PostAsJsonAsync("/api/auth/login", credentials, Token);
            allowed.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
        }

        var rejected = await client.PostAsJsonAsync("/api/auth/login", credentials, Token);

        rejected.StatusCode.ShouldBe(HttpStatusCode.TooManyRequests);
        rejected.Content.Headers.ContentType!.MediaType.ShouldBe("application/problem+json");
        var problem = await rejected.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("status").GetInt32().ShouldBe(429);
        problem.GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe("TooManyLoginAttempts");
        rejected.Headers.RetryAfter.ShouldNotBeNull();
    }

    [Fact]
    public async Task Logout_SignedIn_EndsTheSession()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var logout = await client.PostAsync("/api/auth/logout", null, Token);
        var admin = await client.GetAsync("/api/admin/settings/sync", Token);

        logout.StatusCode.ShouldBe(HttpStatusCode.NoContent);
        admin.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Me_SignedIn_ReturnsEmailOfTheAccount()
    {
        using var client = await _api.CreateSignedInClientAsync(Token);

        var response = await client.GetAsync("/api/auth/me", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        body.GetProperty("email").GetString().ShouldBe(CatalogApiFactory.AdminEmail);
        body.GetProperty("name").GetString().ShouldBe(CatalogApiFactory.AdminName);
        body.EnumerateObject().Count().ShouldBe(2);
    }

    [Fact]
    public async Task Startup_NameChangedInConfiguration_UpdatesItAndKeepsThePassword()
    {
        using var seededClient = await _api.CreateSignedInClientAsync(Token);
        await using var renamedApi = _api.WithAdminName("Ana María");
        using var client = await renamedApi.CreateSignedInClientAsync(Token);

        var body = await client.GetFromJsonAsync<JsonElement>("/api/auth/me", Token);

        body.GetProperty("name").GetString().ShouldBe("Ana María");
    }

    [Fact]
    public async Task Startup_NameRemovedFromConfiguration_MeReturnsNullName()
    {
        using var seededClient = await _api.CreateSignedInClientAsync(Token);
        await using var unnamedApi = _api.WithAdminName(null);
        using var client = await unnamedApi.CreateSignedInClientAsync(Token);

        var body = await client.GetFromJsonAsync<JsonElement>("/api/auth/me", Token);

        body.GetProperty("name").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task Me_WithoutSignIn_ReturnsUnauthorized()
    {
        using var client = _api.CreateHttpsClient();

        var response = await client.GetAsync("/api/auth/me", Token);

        response.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Startup_ConfiguredAccount_IsSeeded()
    {
        using var client = _api.CreateHttpsClient();
        await using var context = _api.CreateDbContext();

        var emails = context.Users.Select(user => user.Email).ToList();

        emails.ShouldBe([CatalogApiFactory.AdminEmail]);
    }

    private static Task<HttpResponseMessage> LoginAsync(HttpClient client, bool rememberMe) =>
        client.PostAsJsonAsync(
            "/api/auth/login",
            new { Email = CatalogApiFactory.AdminEmail, Password = CatalogApiFactory.AdminPassword, RememberMe = rememberMe },
            Token);

    private static string AuthenticationCookieOf(HttpResponseMessage response) =>
        response.Headers.GetValues("Set-Cookie").Single(cookie => cookie.StartsWith(".AspNetCore.Identity.Application=", StringComparison.Ordinal));
}
