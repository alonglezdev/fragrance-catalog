using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;

namespace FragranceCatalog.Api.Authentication;

/// <summary>
/// Registers cookie sign-in for the administrators with ASP.NET Core Identity. The cookie is SameSite=Lax, so the frontend and the API
/// must be published on the same site; relaxing it to None would expose the admin endpoints to cross-site requests.
/// </summary>
internal static class AuthenticationServiceCollectionExtensions
{
    public const int RememberMeDays = 30;

    public static IServiceCollection AddAdminAuthentication(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions<AdminAccountsOptions>()
            .Bind(configuration.GetSection(AdminAccountsOptions.SectionName))
            .Validate(HasCompleteAccounts, $"Every account in '{AdminAccountsOptions.SectionName}' needs an email and a password.")
            .ValidateOnStart();
        services.AddAuthentication(IdentityConstants.ApplicationScheme).AddIdentityCookies();
        services.ConfigureApplicationCookie(ConfigureCookie);
        services.AddIdentityCore<IdentityUser>(identity => identity.User.RequireUniqueEmail = true)
            .AddSignInManager()
            .AddCatalogIdentityStores();
        services.AddAuthorizationBuilder().AddPolicy(AdminAuthorization.PolicyName, policy => policy.RequireAuthenticatedUser());
        services.AddHostedService<AdminAccountSeeder>();
        return services.AddLoginRateLimiting();
    }

    private static bool HasCompleteAccounts(AdminAccountsOptions options) =>
        options.Accounts.All(account => !string.IsNullOrWhiteSpace(account.Email) && !string.IsNullOrWhiteSpace(account.Password));

    private static void ConfigureCookie(CookieAuthenticationOptions cookie)
    {
        cookie.Cookie.HttpOnly = true;
        cookie.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        cookie.Cookie.SameSite = SameSiteMode.Lax;
        cookie.ExpireTimeSpan = TimeSpan.FromDays(RememberMeDays);
        cookie.SlidingExpiration = true;
        cookie.Events.OnRedirectToLogin = context => RespondWithStatusAsync(context.Response, StatusCodes.Status401Unauthorized);
        cookie.Events.OnRedirectToAccessDenied = context => RespondWithStatusAsync(context.Response, StatusCodes.Status403Forbidden);
    }

    private static Task RespondWithStatusAsync(HttpResponse response, int statusCode)
    {
        response.StatusCode = statusCode;
        return Task.CompletedTask;
    }
}
