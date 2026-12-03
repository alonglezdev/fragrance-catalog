namespace FragranceCatalog.Api.Authentication;

/// <summary>An administrator account to create at startup. Comes from user secrets or environment variables, never from the repository.</summary>
public sealed class AdminAccount
{
    /// <summary>Email, also used as the user name to sign in.</summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>Name the panel shows for the account; optional. Unlike the password, a change is applied on the next startup.</summary>
    public string? Name { get; set; }

    /// <summary>Initial password; it only applies when the account is created, so a later password change is kept.</summary>
    public string Password { get; set; } = string.Empty;
}
