using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace FragranceCatalog.Api.Authentication;

/// <summary>
/// Creates the configured administrator accounts that do not exist yet, before the API accepts requests, and keeps the
/// name of every account in step with the configuration. The password of an existing account is never touched, so one
/// changed later is not reset on restart. An account Identity rejects, such as one with a weak password, stops the
/// startup: it is a configuration mistake.
/// </summary>
/// <param name="scopeFactory">Creates the scope of the seeding.</param>
/// <param name="options">Accounts from configuration.</param>
internal sealed class AdminAccountSeeder(IServiceScopeFactory scopeFactory, IOptions<AdminAccountsOptions> options) : IHostedLifecycleService
{
    public async Task StartingAsync(CancellationToken cancellationToken)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        foreach (var account in options.Value.Accounts)
        {
            var user = await userManager.FindByEmailAsync(account.Email) ?? await CreateAsync(userManager, account);
            await SyncNameAsync(userManager, user, NameOf(account));
        }
    }

    public Task StartAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StartedAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppingAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppedAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    private static string? NameOf(AdminAccount account) =>
        string.IsNullOrWhiteSpace(account.Name) ? null : account.Name.Trim();

    private static async Task<IdentityUser> CreateAsync(UserManager<IdentityUser> userManager, AdminAccount account)
    {
        var user = new IdentityUser { UserName = account.Email, Email = account.Email, EmailConfirmed = true };
        ThrowIfFailed(await userManager.CreateAsync(user, account.Password), account.Email, "created");
        return user;
    }

    private static async Task SyncNameAsync(UserManager<IdentityUser> userManager, IdentityUser user, string? name)
    {
        var nameClaims = (await userManager.GetClaimsAsync(user)).Where(claim => claim.Type == AdminAccountClaims.DisplayName).ToList();
        if (nameClaims.Count == 1 && nameClaims[0].Value == name)
        {
            return;
        }

        if (nameClaims.Count > 0)
        {
            ThrowIfFailed(await userManager.RemoveClaimsAsync(user, nameClaims), user.Email, "renamed");
        }

        if (name is not null)
        {
            ThrowIfFailed(await userManager.AddClaimAsync(user, new Claim(AdminAccountClaims.DisplayName, name)), user.Email, "renamed");
        }
    }

    private static void ThrowIfFailed(IdentityResult result, string? email, string operation)
    {
        if (result.Succeeded)
        {
            return;
        }

        var problems = string.Join(", ", result.Errors.Select(error => error.Code));
        throw new InvalidOperationException($"The administrator account '{email}' could not be {operation}: {problems}.");
    }
}
