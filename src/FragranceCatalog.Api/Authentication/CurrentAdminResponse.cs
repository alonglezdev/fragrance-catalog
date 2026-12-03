namespace FragranceCatalog.Api.Authentication;

/// <summary>The administrator behind the current session, so the panel can tell whether it is signed in and who is.</summary>
/// <param name="Email">Email of the signed-in account.</param>
public sealed record CurrentAdminResponse(string Email);
