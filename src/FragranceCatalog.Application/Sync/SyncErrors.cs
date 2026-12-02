using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Sync;

/// <summary>Stable codes of the errors the sync administration can return.</summary>
public static class SyncErrors
{
    /// <summary>Code of a manual sync asked for while another sync is in progress.</summary>
    public const string SyncAlreadyRunning = nameof(SyncAlreadyRunning);

    /// <summary>Code of a run that does not exist.</summary>
    public const string SyncRunNotFound = nameof(SyncRunNotFound);

    /// <summary>Code of a history page number below the first page.</summary>
    public const string InvalidPage = nameof(InvalidPage);

    /// <summary>Code of a history page size outside the allowed range.</summary>
    public const string InvalidPageSize = nameof(InvalidPageSize);

    /// <summary>Error for a manual sync that would only wait behind the one in progress.</summary>
    public static Error AlreadyRunning() => new(SyncAlreadyRunning, ErrorKind.Conflict);

    /// <summary>Error for a run that does not exist.</summary>
    /// <param name="runId">Identifier that was not found.</param>
    public static Error RunNotFound(Guid runId) => Error.NotFound(SyncRunNotFound, runId);
}
