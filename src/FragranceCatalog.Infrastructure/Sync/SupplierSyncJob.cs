using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;
using Hangfire;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>
/// The Hangfire job behind both the daily sync and the "update now" button. <see cref="SyncSupplierCatalog"/> assumes no two syncs
/// run at once, so the job holds a distributed lock while it runs and is never retried automatically: a retry would be another full
/// read of the supplier site, and the next daily run or the administrator can start a new sync instead.
/// </summary>
/// <param name="scopeFactory">Creates the scope of each execution.</param>
internal sealed class SupplierSyncJob(IServiceScopeFactory scopeFactory)
{
    /// <summary>
    /// How long a second execution waits for the lock before failing. Kept short on purpose: a sync takes minutes, so waiting
    /// longer would only make the second execution run a full sync right after the first one.
    /// </summary>
    public const int ConcurrentExecutionTimeoutSeconds = 10;

    /// <summary>
    /// Runs one sync in its own dependency injection scope, so each sync gets its own supplier source and the pause between
    /// requests of one sync never mixes with another.
    /// </summary>
    /// <param name="trigger">Whether the daily schedule or the administrator started it.</param>
    /// <param name="cancellationToken">Supplied by Hangfire; signalled when the server shuts down.</param>
    [DisableConcurrentExecution(ConcurrentExecutionTimeoutSeconds)]
    [AutomaticRetry(Attempts = 0)]
    public async Task RunAsync(SyncTrigger trigger, CancellationToken cancellationToken)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        var sync = scope.ServiceProvider.GetRequiredService<SyncSupplierCatalog>();
        await sync.ExecuteAsync(trigger, cancellationToken);
    }
}
