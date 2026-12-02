using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace FragranceCatalog.Api.Authentication;

/// <summary>
/// Creates the configured administrator accounts that do not exist yet, before the API accepts requests.
/// Existing accounts are left untouched, so a password changed later is not reset on restart.
/// An account Identity rejects, such as one with a weak password, stops the startup: it is a configuration mistake.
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
            await CreateIfMissingAsync(userManager, account);
        }
    }

    public Task StartAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StartedAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppingAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppedAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    private static async Task CreateIfMissingAsync(UserManager<IdentityUser> userManager, AdminAccount account)
    {
        if (await userManager.FindByEmailAsync(account.Email) is not null)
        {
            return;
        }

        var user = new IdentityUser { UserName = account.Email, Email = account.Email, EmailConfirmed = true };
        var result = await userManager.CreateAsync(user, account.Password);
        if (!result.Succeeded)
        {
            var problems = string.Join(", ", result.Errors.Select(error => error.Code));
            throw new InvalidOperationException($"The administrator account '{account.Email}' could not be created: {problems}.");
        }
    }
}
