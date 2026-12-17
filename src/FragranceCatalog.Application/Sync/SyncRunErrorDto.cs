using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Sync;

/// <summary>
/// A failure of a sync as the admin panel shows it. The panel explains it from <paramref name="Kind"/> in the administrator's
/// language; the message is technical and only for the developer.
/// </summary>
/// <param name="Kind">What went wrong.</param>
/// <param name="Url">Supplier page, or "sitemap" or "sync" for problems of the whole run.</param>
/// <param name="Message">Why it failed, in technical terms.</param>
/// <param name="Product">The catalog perfume read from that page, or null when the page belongs to none, as with a new perfume that could not be imported.</param>
public sealed record SyncRunErrorDto(SyncErrorKind Kind, string Url, string Message, SyncErrorProductDto? Product);
