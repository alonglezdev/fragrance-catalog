namespace FragranceCatalog.Api.Authentication;

/// <summary>Claims stored with an administrator account besides what Identity keeps on its own.</summary>
public static class AdminAccountClaims
{
    /// <summary>Name the panel shows for the account, such as in its greeting; separate from the email used to sign in.</summary>
    public const string DisplayName = "fragrance_catalog:display_name";
}
