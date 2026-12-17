using FragranceCatalog.Api.Common;
using FragranceCatalog.Application.Sync;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Sync;

/// <summary>The "update now" button, the progress of the sync in course, the daily schedule and the sync history under /api/admin/sync.</summary>
internal static class AdminSyncEndpoints
{
    public static RouteGroupBuilder MapAdminSyncEndpoints(this RouteGroupBuilder admin)
    {
        var sync = admin.MapGroup("/sync").WithTags("Admin sync");
        sync.MapPost("/", StartSyncAsync).ProducesApiProblem(StatusCodes.Status409Conflict);
        sync.MapGet("/current", GetCurrentAsync);
        sync.MapGet("/schedule", GetScheduleAsync);
        sync.MapGet("/runs", ListRunsAsync).ProducesApiProblem(StatusCodes.Status400BadRequest);
        sync.MapGet("/runs/{runId:guid}", GetRunAsync).ProducesApiProblem(StatusCodes.Status404NotFound);
        return admin;
    }

    private static async Task<Results<Accepted, ProblemHttpResult>> StartSyncAsync(StartManualSync startManualSync, CancellationToken cancellationToken) =>
        (await startManualSync.ExecuteAsync(cancellationToken)).ToAcceptedResult();

    private static async Task<Results<Ok<CurrentSyncDto>, NoContent>> GetCurrentAsync(GetCurrentSync getCurrentSync, CancellationToken cancellationToken) =>
        await getCurrentSync.ExecuteAsync(cancellationToken) is { } current ? TypedResults.Ok(current) : TypedResults.NoContent();

    private static async Task<Ok<SyncScheduleDto>> GetScheduleAsync(GetSyncSchedule getSyncSchedule, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getSyncSchedule.ExecuteAsync(cancellationToken));

    private static async Task<Results<Ok<SyncRunPageDto>, ProblemHttpResult>> ListRunsAsync(
        [AsParameters] ListSyncRunsRequest request,
        ListSyncRuns listSyncRuns,
        CancellationToken cancellationToken) =>
        (await listSyncRuns.ExecuteAsync(request, cancellationToken)).ToOkResult();

    private static async Task<Results<Ok<SyncRunDetailDto>, ProblemHttpResult>> GetRunAsync(
        Guid runId,
        GetSyncRun getSyncRun,
        CancellationToken cancellationToken) =>
        (await getSyncRun.ExecuteAsync(runId, cancellationToken)).ToOkResult();
}
