using FragranceCatalog.Api.Common;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace FragranceCatalog.Api.Authentication;

/// <summary>Sign in and sign out of the admin panel under /api/auth, with an Identity cookie. There is no registration endpoint.</summary>
internal static class AuthenticationEndpoints
{
    private const string InvalidCredentials = nameof(InvalidCredentials);

    public static IEndpointRouteBuilder MapAuthenticationEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var authentication = endpoints.MapGroup("/api/auth").WithTags("Authentication");
        authentication.MapPost("/login", LoginAsync).AllowAnonymous().RequireRateLimiting(LoginRateLimiting.PolicyName);
        authentication.MapPost("/logout", LogoutAsync).RequireAuthorization(AdminAuthorization.PolicyName);
        return endpoints;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> LoginAsync(LoginRequest request, SignInManager<IdentityUser> signInManager)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return InvalidCredentialsProblem();
        }

        var result = await signInManager.PasswordSignInAsync(request.Email, request.Password, isPersistent: request.RememberMe, lockoutOnFailure: true);
        return result.Succeeded ? TypedResults.NoContent() : InvalidCredentialsProblem();
    }

    private static async Task<NoContent> LogoutAsync(SignInManager<IdentityUser> signInManager)
    {
        await signInManager.SignOutAsync();
        return TypedResults.NoContent();
    }

    private static ProblemHttpResult InvalidCredentialsProblem() =>
        ResultHttpExtensions.ToProblem(StatusCodes.Status401Unauthorized, [new ProblemError(InvalidCredentials, null, null)]);
}
