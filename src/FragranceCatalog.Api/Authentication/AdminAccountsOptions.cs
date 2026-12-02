namespace FragranceCatalog.Api.Authentication;

/// <summary>Administrator accounts seeded at startup. There is no public registration: these are the only people who can sign in.</summary>
public sealed class AdminAccountsOptions
{
    /// <summary>Configuration section, for example "Admin:Accounts:0:Email" in user secrets.</summary>
    public const string SectionName = "Admin";

    /// <summary>Accounts to create when they do not exist yet.</summary>
    public IList<AdminAccount> Accounts { get; } = [];
}
