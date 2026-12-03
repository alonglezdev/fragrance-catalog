using System.Security.Claims;
using FragranceCatalog.Api.Common;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace FragranceCatalog.Api.Authentication;

/// <summary>
/// Sign in, sign out and read the current session of the admin panel under /api/auth, with an Identity cookie. There is no registration endpoint.
/// </summary>
internal static class AuthenticationEndpoints
{
    public static IEndpointRouteBuilder MapAuthenticationEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var authentication = endpoints.MapGroup("/api/auth").WithTags("Authentication");
        authentication.MapPost("/login", LoginAsync)
            .AllowAnonymous()
            .RequireRateLimiting(LoginRateLimiting.PolicyName)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized, StatusCodes.Status429TooManyRequests);
        authentication.MapPost("/logout", LogoutAsync).RequireAuthorization(AdminAuthorization.PolicyName).ProducesApiProblem(StatusCodes.Status401Unauthorized);
        authentication.MapGet("/me", GetCurrentAdmin).RequireAuthorization(AdminAuthorization.PolicyName).ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return endpoints;
    }

    private static Results<Ok<CurrentAdminResponse>, UnauthorizedHttpResult> GetCurrentAdmin(ClaimsPrincipal user)
    {
        var email = user.FindFirstValue(ClaimTypes.Email);
        return email is null ? TypedResults.Unauthorized() : TypedResults.Ok(new CurrentAdminResponse(email));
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
        ResultHttpExtensions.ToProblem(StatusCodes.Status401Unauthorized, [new ProblemError(AuthenticationErrors.InvalidCredentials, null, null)]);
}
