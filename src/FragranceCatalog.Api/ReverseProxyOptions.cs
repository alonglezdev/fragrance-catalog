namespace FragranceCatalog.Api;

/// <summary>
/// Reverse proxies whose X-Forwarded-For and X-Forwarded-Proto headers are trusted, so the login rate limit sees the real client IP.
/// Both lists are empty by default: no proxy is trusted and the headers are ignored, because any client could send them.
/// </summary>
public sealed class ReverseProxyOptions
{
    /// <summary>Configuration section, for example "ReverseProxy:KnownProxies:0".</summary>
    public const string SectionName = "ReverseProxy";

    /// <summary>Exact proxy addresses, such as "10.0.0.5".</summary>
    public IList<string> KnownProxies { get; } = [];

    /// <summary>Proxy networks in CIDR notation, such as "10.0.0.0/24".</summary>
    public IList<string> KnownNetworks { get; } = [];
}
