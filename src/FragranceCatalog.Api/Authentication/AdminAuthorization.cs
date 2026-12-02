namespace FragranceCatalog.Api.Authentication;

/// <summary>The one authorization policy of the API: every signed-in account is an administrator.</summary>
internal static class AdminAuthorization
{
    public const string PolicyName = "Admin";
}
