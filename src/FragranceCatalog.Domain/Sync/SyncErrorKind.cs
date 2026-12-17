namespace FragranceCatalog.Domain.Sync;

/// <summary>
/// What went wrong in one error of a sync, so the admin panel can explain it in the administrator's language
/// instead of showing the technical message.
/// </summary>
public enum SyncErrorKind
{
    /// <summary>Recorded before errors had a kind; only the technical message says what happened.</summary>
    Unknown,

    /// <summary>The list of supplier products could not be downloaded or read.</summary>
    SitemapUnreadable,

    /// <summary>The supplier listed no products at all, so nothing was changed.</summary>
    CatalogEmpty,

    /// <summary>A product page could not be downloaded: the supplier site did not answer or answered with an error.</summary>
    ProductPageUnavailable,

    /// <summary>A product page was downloaded but its content is missing data or is not what the reader expects.</summary>
    ProductPageUnreadable,

    /// <summary>A product was read but its data breaks a rule of the catalog, so it was skipped.</summary>
    ProductRejected,

    /// <summary>The sync stopped halfway, for example because the server restarted, and was closed as failed later.</summary>
    Interrupted,

    /// <summary>The sync was cancelled while it ran.</summary>
    Cancelled,

    /// <summary>An unexpected error stopped the sync.</summary>
    Unexpected,
}
