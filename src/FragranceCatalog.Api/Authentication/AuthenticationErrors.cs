namespace FragranceCatalog.Api.Authentication;

/// <summary>Error codes of the admin sign-in, which the HTTP layer produces itself instead of a use case.</summary>
public static class AuthenticationErrors
{
    /// <summary>Code of a sign-in with a wrong or missing email or password; it does not say which one, on purpose.</summary>
    public const string InvalidCredentials = nameof(InvalidCredentials);

    /// <summary>Code of a sign-in refused because the address made too many attempts in the last minute.</summary>
    public const string TooManyLoginAttempts = nameof(TooManyLoginAttempts);
}
