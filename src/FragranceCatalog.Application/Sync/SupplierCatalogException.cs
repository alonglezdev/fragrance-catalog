using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Sync;

/// <summary>
/// A supplier page could not be downloaded, or its content is not what the reader expects, for example a missing price
/// or prices that contradict each other. The sync records it as an error for that URL and continues.
/// </summary>
public sealed class SupplierCatalogException : Exception
{
    /// <summary>Creates the exception for a page whose content is missing data or is inconsistent.</summary>
    /// <param name="message">What is missing or inconsistent.</param>
    public SupplierCatalogException(string message)
        : base(message)
    {
    }

    /// <summary>Creates the exception for a page whose content could not be read, wrapping the error behind it.</summary>
    /// <param name="message">What is missing or inconsistent.</param>
    /// <param name="innerException">The original error.</param>
    public SupplierCatalogException(string message, Exception innerException)
        : base(message, innerException)
    {
    }

    /// <summary>Creates the exception for a page that failed in a known way, such as one that could not be downloaded.</summary>
    /// <param name="kind">What went wrong with the page.</param>
    /// <param name="message">What happened, for the developer.</param>
    /// <param name="innerException">The original error.</param>
    public SupplierCatalogException(SyncErrorKind kind, string message, Exception innerException)
        : base(message, innerException)
    {
        Kind = kind;
    }

    /// <summary>What went wrong with the page: unreadable content unless the source says otherwise.</summary>
    public SyncErrorKind Kind { get; } = SyncErrorKind.ProductPageUnreadable;
}
