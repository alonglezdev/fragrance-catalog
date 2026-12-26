using FragranceCatalog.Application.Dashboard;
using Microsoft.AspNetCore.Http.HttpResults;

namespace FragranceCatalog.Api.Dashboard;

/// <summary>The summary of the panel under /api/admin/dashboard: what needs attention today and how the updates are going.</summary>
internal static class AdminDashboardEndpoints
{
    public static RouteGroupBuilder MapAdminDashboardEndpoints(this RouteGroupBuilder admin)
    {
        admin.MapGet("/dashboard", GetDashboardAsync).WithTags("Admin dashboard");
        return admin;
    }

    private static async Task<Ok<DashboardDto>> GetDashboardAsync(GetDashboard getDashboard, CancellationToken cancellationToken) =>
        TypedResults.Ok(await getDashboard.ExecuteAsync(cancellationToken));
}
