using System.Security.Claims;
using Microsoft.AspNetCore.Identity;

namespace FragranceCatalog.Api.Authentication;

/// <summary>Who is behind the current session of the panel, by the name she is greeted with.</summary>
internal static class CurrentAdmin
{
    /// <summary>The account of the session and its name, or null when the session has no account with an email.</summary>
    /// <param name="principal">User of the request.</param>
    /// <param name="userManager">Identity accounts.</param>
    public static async Task<(string Email, string? Name)?> FindAsync(ClaimsPrincipal principal, UserManager<IdentityUser> userManager)
    {
        var user = await userManager.GetUserAsync(principal);
        if (user?.Email is not { } email)
        {
            return null;
        }

        var claims = await userManager.GetClaimsAsync(user);
        var name = claims.FirstOrDefault(claim => claim.Type == AdminAccountClaims.DisplayName)?.Value;
        return (email, name);
    }
}
