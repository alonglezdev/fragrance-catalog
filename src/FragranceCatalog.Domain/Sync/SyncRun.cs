using FragranceCatalog.Domain.Common;

namespace FragranceCatalog.Domain.Sync;

/// <summary>
/// One execution of the catalog sync, kept as history. It starts as <see cref="SyncStatus.Running"/> and ends exactly once,
/// either succeeded with change counts or failed; errors per page are recorded in both cases.
/// The only way back is <see cref="ReopenAfterFailedSave"/>, when the end of the run could not be stored.
/// While it runs it reports its progress: the stage moves forward through <see cref="SyncStage"/> and the processed count only grows,
/// so the admin panel can show how far it got.
/// </summary>
public sealed class SyncRun
{
    private readonly List<SyncRunError> _errors = [];

    private SyncRun(Guid id, DateTimeOffset startedAt, SyncTrigger trigger)
    {
        Id = id;
        StartedAt = startedAt;
        Trigger = trigger;
        Status = SyncStatus.Running;
        Stage = SyncStage.ReadingSitemap;
        LastProgressAt = startedAt;
    }

    /// <summary>Identifier of the run.</summary>
    public Guid Id { get; private set; }

    /// <summary>UTC instant the run started.</summary>
    public DateTimeOffset StartedAt { get; private set; }

    /// <summary>UTC instant the run ended, or null while it is running.</summary>
    public DateTimeOffset? FinishedAt { get; private set; }

    /// <summary>What started the run.</summary>
    public SyncTrigger Trigger { get; private set; }

    /// <summary>Current outcome.</summary>
    public SyncStatus Status { get; private set; }

    /// <summary>Products imported for the first time; zero unless the run succeeded.</summary>
    public int CreatedCount { get; private set; }

    /// <summary>Products whose supplier price changed; zero unless the run succeeded.</summary>
    public int PriceChangedCount { get; private set; }

    /// <summary>Products marked as discontinued; zero unless the run succeeded.</summary>
    public int DiscontinuedCount { get; private set; }

    /// <summary>Discontinued products that came back; zero unless the run succeeded.</summary>
    public int ReactivatedCount { get; private set; }

    /// <summary>Supplier pages or steps that failed. Counts errors stored earlier too, so it stays right on a run read back without them.</summary>
    public int ErrorCount { get; private set; }

    /// <summary>Step the run reached; a finished run keeps the stage it ended in.</summary>
    public SyncStage Stage { get; private set; }

    /// <summary>Product pages the supplier lists, or null while the sitemap is still being read.</summary>
    public int? TotalProductCount { get; private set; }

    /// <summary>Product pages already downloaded, successfully or not.</summary>
    public int ProcessedProductCount { get; private set; }

    /// <summary>UTC instant the product downloads began, the base of the remaining time estimate; null before that stage.</summary>
    public DateTimeOffset? DownloadStartedAt { get; private set; }

    /// <summary>UTC instant of the last progress reported, so a stalled run can be told apart from a slow one.</summary>
    public DateTimeOffset LastProgressAt { get; private set; }

    /// <summary>Why the run failed, or null unless it failed.</summary>
    public SyncFailureReason? FailureReason { get; private set; }

    /// <summary>Failed pages with the reason for each.</summary>
    public IReadOnlyList<SyncRunError> Errors => _errors;

    /// <summary>Whether the run has already succeeded or failed.</summary>
    public bool IsFinished => Status != SyncStatus.Running;

    /// <summary>Opens a new run in the <see cref="SyncStatus.Running"/> state.</summary>
    /// <param name="trigger">What started the run.</param>
    /// <param name="startedAt">Start instant.</param>
    public static SyncRun Start(SyncTrigger trigger, DateTimeOffset startedAt)
    {
        Guard.ThrowIfUndefined(trigger);

        return new SyncRun(Guid.CreateVersion7(), startedAt.ToUniversalTime(), trigger);
    }

    /// <summary>Records a supplier page that failed so the run can continue with the rest.</summary>
    /// <param name="kind">What went wrong.</param>
    /// <param name="url">Supplier page that failed, or the step of the whole run.</param>
    /// <param name="message">Why it failed, for the developer.</param>
    public void RecordError(SyncErrorKind kind, string url, string message)
    {
        EnsureRunning();
        Guard.ThrowIfUndefined(kind);
        ArgumentException.ThrowIfNullOrWhiteSpace(url);
        ArgumentException.ThrowIfNullOrWhiteSpace(message);

        _errors.Add(SyncRunError.Create(Id, kind, url, message));
        ErrorCount++;
    }

    /// <summary>Moves to the product downloads once the sitemap has been read.</summary>
    /// <param name="totalProductCount">Product pages the supplier lists.</param>
    /// <param name="reportedAt">Instant the downloads begin.</param>
    public void BeginDownloadingProducts(int totalProductCount, DateTimeOffset reportedAt)
    {
        EnsureRunning();
        ArgumentOutOfRangeException.ThrowIfNegative(totalProductCount);
        MoveTo(SyncStage.DownloadingProducts, reportedAt);

        TotalProductCount = totalProductCount;
        DownloadStartedAt = reportedAt.ToUniversalTime();
    }

    /// <summary>Counts one more product page as handled, whether it was read or failed.</summary>
    /// <param name="reportedAt">Instant the page was handled.</param>
    public void RecordProductProcessed(DateTimeOffset reportedAt)
    {
        EnsureRunning();
        if (Stage != SyncStage.DownloadingProducts)
        {
            throw new InvalidOperationException($"Sync run {Id} is in {Stage}; products are only processed while downloading them.");
        }

        if (ProcessedProductCount >= TotalProductCount)
        {
            throw new InvalidOperationException($"Sync run {Id} already processed its {TotalProductCount} products.");
        }

        ProcessedProductCount++;
        LastProgressAt = reportedAt.ToUniversalTime();
    }

    /// <summary>Moves to comparing and saving, once every product page was handled.</summary>
    /// <param name="reportedAt">Instant the stage begins.</param>
    public void BeginApplyingChanges(DateTimeOffset reportedAt)
    {
        EnsureRunning();
        MoveTo(SyncStage.ApplyingChanges, reportedAt);
    }

    /// <summary>Closes the run after its changes were applied to the catalog.</summary>
    /// <param name="counts">How many products each kind of change touched.</param>
    /// <param name="finishedAt">End instant, not before the start.</param>
    public void Complete(SyncChangeCounts counts, DateTimeOffset finishedAt)
    {
        EnsureRunning();
        ArgumentNullException.ThrowIfNull(counts);
        ArgumentOutOfRangeException.ThrowIfNegative(counts.Created, nameof(counts));
        ArgumentOutOfRangeException.ThrowIfNegative(counts.PriceChanged, nameof(counts));
        ArgumentOutOfRangeException.ThrowIfNegative(counts.Discontinued, nameof(counts));
        ArgumentOutOfRangeException.ThrowIfNegative(counts.Reactivated, nameof(counts));

        CreatedCount = counts.Created;
        PriceChangedCount = counts.PriceChanged;
        DiscontinuedCount = counts.Discontinued;
        ReactivatedCount = counts.Reactivated;
        Finish(SyncStatus.Succeeded, finishedAt);
    }

    /// <summary>Closes the run without applying any change to the catalog.</summary>
    /// <param name="reason">Why the run could not finish.</param>
    /// <param name="finishedAt">End instant, not before the start.</param>
    public void Fail(SyncFailureReason reason, DateTimeOffset finishedAt)
    {
        EnsureRunning();
        Guard.ThrowIfUndefined(reason);

        Finish(SyncStatus.Failed, finishedAt);
        FailureReason = reason;
    }

    /// <summary>
    /// Takes back a success that could not be stored together with its catalog changes, so the run can end as failed:
    /// those changes were rolled back, so the counts no longer describe anything that happened.
    /// </summary>
    public void ReopenAfterFailedSave()
    {
        if (Status != SyncStatus.Succeeded)
        {
            throw new InvalidOperationException($"Sync run {Id} is {Status}; only a succeeded run can be reopened.");
        }

        CreatedCount = 0;
        PriceChangedCount = 0;
        DiscontinuedCount = 0;
        ReactivatedCount = 0;
        Status = SyncStatus.Running;
        FinishedAt = null;
    }

    private void MoveTo(SyncStage stage, DateTimeOffset reportedAt)
    {
        if (stage <= Stage)
        {
            throw new InvalidOperationException($"Sync run {Id} is already in {Stage}; it cannot move to {stage}.");
        }

        Stage = stage;
        LastProgressAt = reportedAt.ToUniversalTime();
    }

    private void Finish(SyncStatus status, DateTimeOffset finishedAt)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(finishedAt, StartedAt);

        Status = status;
        FinishedAt = finishedAt.ToUniversalTime();
    }

    private void EnsureRunning()
    {
        if (IsFinished)
        {
            throw new InvalidOperationException($"Sync run {Id} already finished as {Status}.");
        }
    }
}
