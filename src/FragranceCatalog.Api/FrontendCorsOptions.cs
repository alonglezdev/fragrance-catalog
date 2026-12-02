namespace FragranceCatalog.Api;

/// <summary>Origins of the Angular frontend allowed to call the API with the admin cookie. Empty means no cross-origin access.</summary>
public sealed class FrontendCorsOptions
{
    /// <summary>Configuration section, for example "Cors:AllowedOrigins:0".</summary>
    public const string SectionName = "Cors";

    /// <summary>Exact origins such as "https://catalog.example.com"; wildcards are not allowed because requests carry credentials.</summary>
    public IList<string> AllowedOrigins { get; } = [];
}
