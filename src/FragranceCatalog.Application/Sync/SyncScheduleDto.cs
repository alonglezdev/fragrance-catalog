namespace FragranceCatalog.Application.Sync;

/// <summary>Whether the catalog updates by itself every day and when it will next do so, for the panel to warn when it does not.</summary>
/// <param name="IsDailySyncOn">Whether the daily sync really runs: switched on in the settings and allowed in this environment.</param>
/// <param name="DailySyncTime">Local time of the daily sync, always in Mexico City time.</param>
/// <param name="NextRunAt">UTC instant of the next daily sync, or null when the daily sync is off.</param>
/// <param name="LastSucceededAt">UTC end of the last sync that finished, or null when none has. Failed, interrupted and cancelled syncs do not count: they change nothing, so the costs are as old as the last one that finished.</param>
public sealed record SyncScheduleDto(bool IsDailySyncOn, TimeOnly DailySyncTime, DateTimeOffset? NextRunAt, DateTimeOffset? LastSucceededAt);
