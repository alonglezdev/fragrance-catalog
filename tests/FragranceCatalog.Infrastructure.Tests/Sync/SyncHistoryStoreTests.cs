using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Sync;
using FragranceCatalog.Infrastructure.Tests.Persistence;

namespace FragranceCatalog.Infrastructure.Tests.Sync;

public sealed class SyncHistoryStoreTests(PostgresDatabaseFixture database)
{
    private static readonly DateTimeOffset _latestRunStartedAt = new(2100, 1, 1, 10, 0, 0, TimeSpan.Zero);

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task HasRunningRunAsync_RunStoredAsRunning_ReturnsTrue()
    {
        await SaveAsync(SyncRun.Start(SyncTrigger.Manual, _latestRunStartedAt.AddYears(-50)));
        await using var context = database.CreateDbContext();

        var hasRunningRun = await new SyncHistoryStore(context).HasRunningRunAsync(Token);

        hasRunningRun.ShouldBeTrue();
    }

    [Fact]
    public async Task FindRunningRunAsync_SeveralRunning_ReturnsTheMostRecentOne()
    {
        var latestRunning = SyncRun.Start(SyncTrigger.Manual, _latestRunStartedAt.AddDays(-10));
        await SaveAsync(SyncRun.Start(SyncTrigger.Manual, _latestRunStartedAt.AddDays(-11)));
        await SaveAsync(latestRunning);
        await using var context = database.CreateDbContext();

        var running = await new SyncHistoryStore(context).FindRunningRunAsync(Token);

        running.ShouldNotBeNull().Id.ShouldBe(latestRunning.Id);
    }

    [Fact]
    public async Task ListRunsAsync_FirstPage_ReturnsMostRecentFirstWithoutErrors()
    {
        var older = FailedRunWithError(_latestRunStartedAt.AddDays(-1));
        var newer = FailedRunWithError(_latestRunStartedAt);
        await SaveAsync(older);
        await SaveAsync(newer);
        await using var context = database.CreateDbContext();

        var runs = await new SyncHistoryStore(context).ListRunsAsync(0, 2, Token);

        runs.Select(run => run.Id).ShouldBe([newer.Id, older.Id]);
        runs[0].ErrorCount.ShouldBe(1);
        runs[0].Errors.ShouldBeEmpty();
    }

    [Fact]
    public async Task CountRunsAsync_AfterSavingARun_CountsIt()
    {
        await using var context = database.CreateDbContext();
        var store = new SyncHistoryStore(context);
        var countBefore = await store.CountRunsAsync(Token);
        await SaveAsync(SyncRun.Start(SyncTrigger.Manual, _latestRunStartedAt.AddYears(-60)));

        var countAfter = await store.CountRunsAsync(Token);

        countAfter.ShouldBeGreaterThanOrEqualTo(countBefore + 1);
    }

    [Fact]
    public async Task FindRunAsync_StoredRun_ReturnsItWithErrors()
    {
        var run = FailedRunWithError(_latestRunStartedAt.AddYears(-70));
        await SaveAsync(run);
        await using var context = database.CreateDbContext();

        var stored = await new SyncHistoryStore(context).FindRunAsync(run.Id, Token);

        stored.ShouldNotBeNull();
        stored.Status.ShouldBe(SyncStatus.Failed);
        stored.Errors.ShouldHaveSingleItem().Url.ShouldBe("sitemap");
    }

    [Fact]
    public async Task FindRunAsync_FailedRun_KeepsErrorKindAndFailureReason()
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _latestRunStartedAt.AddYears(-71));
        run.RecordError(SyncErrorKind.Interrupted, "sync", "The sync was interrupted before it finished.");
        run.Fail(SyncFailureReason.Interrupted, run.StartedAt.AddMinutes(5));
        await SaveAsync(run);
        await using var context = database.CreateDbContext();

        var stored = await new SyncHistoryStore(context).FindRunAsync(run.Id, Token);

        stored.ShouldNotBeNull().FailureReason.ShouldBe(SyncFailureReason.Interrupted);
        stored.Errors.ShouldHaveSingleItem().Kind.ShouldBe(SyncErrorKind.Interrupted);
    }

    [Fact]
    public async Task FindProductsBySourceUrlAsync_PageOfCatalogPerfume_ReturnsItWithItsBrand()
    {
        var brand = CatalogTestData.NewBrand();
        var product = CatalogTestData.NewProduct(brand);
        await using (var arrange = database.CreateDbContext())
        {
            arrange.Brands.Add(brand);
            arrange.Products.Add(product);
            await arrange.SaveChangesAsync(Token);
        }

        await using var context = database.CreateDbContext();

        var found = await new SyncHistoryStore(context).FindProductsBySourceUrlAsync([product.SourceUrl, "https://magnaperfumes.com/unknown/"], Token);

        var match = found.ShouldHaveSingleItem();
        match.SourceUrl.ShouldBe(product.SourceUrl);
        match.Product.ShouldBe(new SyncErrorProductDto(product.Id, product.Name, ProductDisplayName.Of(product.Name, brand.Name, product.SizeMl, product.Gender), product.SizeMl, product.Gender, null, brand.Name));
    }

    [Fact]
    public async Task FindRunAsync_UnknownRun_ReturnsNull()
    {
        await using var context = database.CreateDbContext();

        var stored = await new SyncHistoryStore(context).FindRunAsync(Guid.CreateVersion7(), Token);

        stored.ShouldBeNull();
    }

    [Fact]
    public async Task FindLastSucceededAtAsync_LaterRunFailed_ReturnsTheEndOfTheSucceededOne()
    {
        var finishedAt = _latestRunStartedAt.AddDays(-2).AddMinutes(20);
        var succeeded = SyncRun.Start(SyncTrigger.Manual, _latestRunStartedAt.AddDays(-2));
        succeeded.Complete(new SyncChangeCounts(1, 0, 0, 0), finishedAt);
        await using var context = database.CreateDbContext();
        await using var rolledBackTransaction = await context.Database.BeginTransactionAsync(Token);
        context.SyncRuns.AddRange(succeeded, FailedRunWithError(_latestRunStartedAt.AddDays(-1)));
        await context.SaveChangesAsync(Token);

        var lastSucceededAt = await new SyncHistoryStore(context).FindLastSucceededAtAsync(Token);

        lastSucceededAt.ShouldBe(finishedAt);
    }

    private static SyncRun FailedRunWithError(DateTimeOffset startedAt)
    {
        var run = SyncRun.Start(SyncTrigger.Scheduled, startedAt);
        run.RecordError(SyncErrorKind.ProductPageUnreadable, "sitemap", "Timeout");
        run.Fail(SyncFailureReason.TooManyFailedPages, startedAt);
        return run;
    }

    private async Task SaveAsync(SyncRun run)
    {
        await using var context = database.CreateDbContext();
        context.SyncRuns.Add(run);
        await context.SaveChangesAsync(Token);
    }
}
