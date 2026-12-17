using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Infrastructure.Sync;

/// <summary>Reads the sync history with EF Core, untracked.</summary>
/// <param name="dbContext">Unit of work of the request.</param>
internal sealed class SyncHistoryStore(FragranceCatalogDbContext dbContext) : ISyncHistoryStore
{
    /// <inheritdoc />
    public Task<bool> HasRunningRunAsync(CancellationToken cancellationToken) =>
        dbContext.SyncRuns.AnyAsync(run => run.Status == SyncStatus.Running, cancellationToken);

    /// <inheritdoc />
    public Task<SyncRun?> FindRunningRunAsync(CancellationToken cancellationToken) =>
        dbContext.SyncRuns.AsNoTracking()
            .Where(run => run.Status == SyncStatus.Running)
            .OrderByDescending(run => run.StartedAt)
            .FirstOrDefaultAsync(cancellationToken);

    /// <inheritdoc />
    public Task<int> CountRunsAsync(CancellationToken cancellationToken) => dbContext.SyncRuns.CountAsync(cancellationToken);

    /// <inheritdoc />
    public async Task<IReadOnlyList<SyncRun>> ListRunsAsync(int skip, int take, CancellationToken cancellationToken) =>
        await dbContext.SyncRuns.AsNoTracking()
            .OrderByDescending(run => run.StartedAt)
            .ThenByDescending(run => run.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);

    /// <inheritdoc />
    public Task<SyncRun?> FindRunAsync(Guid runId, CancellationToken cancellationToken) =>
        dbContext.SyncRuns.AsNoTracking()
            .Include(run => run.Errors)
            .SingleOrDefaultAsync(run => run.Id == runId, cancellationToken);

    /// <inheritdoc />
    public async Task<IReadOnlyList<SyncErrorProduct>> FindProductsBySourceUrlAsync(IReadOnlyCollection<string> sourceUrls, CancellationToken cancellationToken)
    {
        if (sourceUrls.Count == 0)
        {
            return [];
        }

        return await dbContext.Products.AsNoTracking()
            .Where(product => sourceUrls.Contains(product.SourceUrl))
            .Join(
                dbContext.Brands,
                product => product.BrandId,
                brand => brand.Id,
                (product, brand) => new SyncErrorProduct(product.SourceUrl, new SyncErrorProductDto(product.Id, product.Name, brand.Name)))
            .ToListAsync(cancellationToken);
    }
}
