using FragranceCatalog.Api.Common;
using FragranceCatalog.Application.Sync;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Sync;

/// <summary>The "update now" button and the sync history under /api/admin/sync.</summary>
internal static class AdminSyncEndpoints
{
    public static RouteGroupBuilder MapAdminSyncEndpoints(this RouteGroupBuilder admin)
    {
        var sync = admin.MapGroup("/sync").WithTags("Admin sync");
        sync.MapPost("/", StartSyncAsync);
        sync.MapGet("/runs", ListRunsAsync);
        sync.MapGet("/runs/{runId:guid}", GetRunAsync);
        return admin;
    }

    private static async Task<Results<Accepted, ProblemHttpResult>> StartSyncAsync(StartManualSync startManualSync, CancellationToken cancellationToken) =>
        (await startManualSync.ExecuteAsync(cancellationToken)).ToAcceptedResult();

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
