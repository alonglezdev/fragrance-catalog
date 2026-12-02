namespace FragranceCatalog.Api.Authentication;

/// <summary>Credentials of an administrator.</summary>
/// <param name="Email">Account email.</param>
/// <param name="Password">Account password.</param>
/// <param name="RememberMe">
/// True keeps the session across browser restarts for 30 days, renewed while the panel is used; false ends it when the browser closes.
/// </param>
public sealed record LoginRequest(string? Email, string? Password, bool RememberMe = false);
