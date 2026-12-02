using Microsoft.Extensions.Logging;

namespace FragranceCatalog.Infrastructure.Suppliers.Magna;

/// <summary>Structured log entries of the Magna reader. Failed pages are logged by the sync with its run id; these describe the scraping itself.</summary>
internal static partial class MagnaLog
{
    [LoggerMessage(Level = LogLevel.Information, Message = "Read {SitemapCount} Magna product sitemaps listing {ProductCount} product pages")]
    public static partial void SitemapsRead(this ILogger logger, int sitemapCount, int productCount);

    [LoggerMessage(Level = LogLevel.Debug, Message = "Downloaded {Url} in {ElapsedMs} ms")]
    public static partial void PageDownloaded(this ILogger logger, string url, double elapsedMs);

    [LoggerMessage(Level = LogLevel.Debug, Message = "Could not download {Url}")]
    public static partial void DownloadFailed(this ILogger logger, Exception exception, string url);

    [LoggerMessage(Level = LogLevel.Warning, Message = "No Catalyst product data in {Url}; read without offers or the gender field. Magna may have changed its page format")]
    public static partial void CatalystDataMissing(this ILogger logger, string url);
}
