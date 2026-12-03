namespace FragranceCatalog.Api.Authentication;

/// <summary>The administrator behind the current session, so the panel can tell whether it is signed in and who is.</summary>
/// <param name="Email">Email of the signed-in account.</param>
/// <param name="Name">Name to greet the administrator with, or null when the account has none configured.</param>
public sealed record CurrentAdminResponse(string Email, string? Name);
