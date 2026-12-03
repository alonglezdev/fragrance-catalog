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
        authentication.MapGet("/me", GetCurrentAdminAsync).RequireAuthorization(AdminAuthorization.PolicyName).ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return endpoints;
    }

    private static async Task<Results<Ok<CurrentAdminResponse>, UnauthorizedHttpResult>> GetCurrentAdminAsync(ClaimsPrincipal principal, UserManager<IdentityUser> userManager)
    {
        var user = await userManager.GetUserAsync(principal);
        if (user?.Email is not { } email)
        {
            return TypedResults.Unauthorized();
        }

        var claims = await userManager.GetClaimsAsync(user);
        var name = claims.FirstOrDefault(claim => claim.Type == AdminAccountClaims.DisplayName)?.Value;
        return TypedResults.Ok(new CurrentAdminResponse(email, name));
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
