using FragranceCatalog.Application.Sync;

namespace FragranceCatalog.Application.Dashboard;

/// <summary>What needs the attention of the administrator today, and how the updates are going.</summary>
/// <param name="LossProducts">Perfumes that sell below their cost.</param>
/// <param name="ScheduledLossExceptions">Exceptions that will sell perfumes below their cost when they start, soonest first.</param>
/// <param name="EndingExceptions">Exceptions that stop in the next days.</param>
/// <param name="UnreviewedAlerts">Alerts nobody has reviewed.</param>
/// <param name="LatestRun">The most recent update, running or finished, or null when there is none.</param>
/// <param name="Schedule">Whether the daily update runs and when.</param>
public sealed record DashboardDto(
    LossProductsDto LossProducts,
    IReadOnlyList<ScheduledLossExceptionDto> ScheduledLossExceptions,
    EndingExceptionsDto EndingExceptions,
    UnreviewedAlertsDto UnreviewedAlerts,
    SyncRunDto? LatestRun,
    SyncScheduleDto Schedule);
