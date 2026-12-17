namespace FragranceCatalog.Domain.Sync;

/// <summary>Why a sync ended as failed without changing the catalog, so the panel can say it in one line.</summary>
public enum SyncFailureReason
{
    /// <summary>Failed before runs recorded their reason.</summary>
    Unknown,

    /// <summary>The list of supplier products could not be downloaded or read.</summary>
    SitemapUnreadable,

    /// <summary>The supplier listed no products.</summary>
    CatalogEmpty,

    /// <summary>More product pages failed than the failure threshold allows.</summary>
    TooManyFailedPages,

    /// <summary>The sync stopped halfway and was closed as failed later.</summary>
    Interrupted,

    /// <summary>The sync was cancelled while it ran.</summary>
    Cancelled,

    /// <summary>An unexpected error stopped the sync, including a failure to save its changes.</summary>
    Unexpected,
}
