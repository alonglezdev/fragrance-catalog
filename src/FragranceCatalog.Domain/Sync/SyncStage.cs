namespace FragranceCatalog.Domain.Sync;

/// <summary>Step a sync is in, in the order they happen; a run never goes back to an earlier stage.</summary>
public enum SyncStage
{
    /// <summary>Listing the product pages from the supplier sitemap.</summary>
    ReadingSitemap,

    /// <summary>Downloading and reading each product page; the slow part of the sync.</summary>
    DownloadingProducts,

    /// <summary>Comparing with the catalog and saving every change at once.</summary>
    ApplyingChanges,
}
