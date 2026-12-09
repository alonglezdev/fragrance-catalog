using FragranceCatalog.Application.Settings;
using FragranceCatalog.Application.Sync;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>
/// Prepares the sync when the API starts: closes runs left as running by a restart, so "update now" is not blocked, deletes
/// the sync jobs that were in progress, so Hangfire does not run them again, and schedules the daily job from the stored settings. It works in <see cref="StartingAsync"/>, which the host runs before starting any hosted
/// service, so it always finishes before the Hangfire server picks up a job and cannot close a sync that has just begun.
/// It assumes a single API instance hosting the only Hangfire server; see <see cref="CloseInterruptedSyncRuns"/>.
/// </summary>
/// <param name="scopeFactory">Creates the scope of the startup work.</param>
internal sealed class SyncStartupService(IServiceScopeFactory scopeFactory) : IHostedLifecycleService
{
    /// <inheritdoc />
    public async Task StartingAsync(CancellationToken cancellationToken)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<CloseInterruptedSyncRuns>().ExecuteAsync(cancellationToken);
        scope.ServiceProvider.GetRequiredService<InterruptedSyncJobs>().DeleteAll();
        await scope.ServiceProvider.GetRequiredService<ScheduleDailySync>().ExecuteAsync(cancellationToken);
    }

    /// <inheritdoc />
    public Task StartAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    /// <inheritdoc />
    public Task StartedAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    /// <inheritdoc />
    public Task StoppingAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    /// <inheritdoc />
    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    /// <inheritdoc />
    public Task StoppedAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
