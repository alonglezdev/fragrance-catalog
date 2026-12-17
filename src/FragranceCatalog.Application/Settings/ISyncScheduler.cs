using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Settings;

/// <summary>Keeps the daily sync job in line with the settings, so a change applies without restarting the API.</summary>
public interface ISyncScheduler
{
    /// <summary>Whether this environment registers the daily job at all; when it does not, the daily sync never runs, whatever the settings say.</summary>
    bool IsDailyJobAllowed { get; }

    /// <summary>Reschedules the daily job with the new time and zone, or removes it if the daily sync is off. A sync already running keeps its values.</summary>
    /// <param name="settings">The settings just saved.</param>
    /// <param name="cancellationToken">Stops the operation.</param>
    Task ApplyScheduleAsync(SyncSettings settings, CancellationToken cancellationToken);
}
