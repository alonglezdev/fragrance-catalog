namespace FragranceCatalog.Application.Sync;

/// <summary>A supplier page that failed during a sync, as the admin panel shows it.</summary>
/// <param name="Url">Supplier page, or "sitemap" or "sync" for problems of the whole run.</param>
/// <param name="Message">Why it failed.</param>
public sealed record SyncRunErrorDto(string Url, string Message);
