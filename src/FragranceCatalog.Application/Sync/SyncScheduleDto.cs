namespace FragranceCatalog.Application.Sync;

/// <summary>Whether the catalog updates by itself every day and when it will next do so, for the panel to warn when it does not.</summary>
/// <param name="IsDailySyncOn">Whether the daily sync really runs: switched on in the settings and allowed in this environment.</param>
/// <param name="DailySyncTime">Local time of the daily sync, always in Mexico City time.</param>
/// <param name="NextRunAt">UTC instant of the next daily sync, or null when the daily sync is off.</param>
public sealed record SyncScheduleDto(bool IsDailySyncOn, TimeOnly DailySyncTime, DateTimeOffset? NextRunAt);
