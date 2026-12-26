using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Alerts;
using FragranceCatalog.Infrastructure.Persistence;
using FragranceCatalog.Infrastructure.Tests.Persistence;
using Microsoft.EntityFrameworkCore;
using static FragranceCatalog.Infrastructure.Tests.Persistence.CatalogTestData;

namespace FragranceCatalog.Infrastructure.Tests.Alerts;

public sealed class PricingAlertStoreTests(PostgresDatabaseFixture database)
{
    private static readonly DateTimeOffset _syncStart = new(2090, 1, 1, 4, 0, 0, TimeSpan.Zero);

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task GetAlertProductsAsync_ProductsInCatalog_ReturnsCurrentCostSizeAndGenderWithoutDiscontinued()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        var product = NewProduct(brand, regularPrice: 1000m, capturedAt: _syncStart);
        product.RecordSupplierPrice(1300m, 1250m, _syncStart.AddMinutes(5));
        var discontinued = NewProduct(brand, capturedAt: _syncStart);
        discontinued.MarkAsDiscontinued();
        context.Brands.Add(brand);
        context.Products.AddRange(product, discontinued);
        await context.SaveChangesAsync(Token);

        var products = await new PricingAlertStore(context).GetAlertProductsAsync(Token);

        var found = products.Where(candidate => candidate.BrandId == brand.Id).ShouldHaveSingleItem();
        found.ProductId.ShouldBe(product.Id);
        found.Cost.ShouldBe(1250m);
        found.BrandName.ShouldBe(brand.Name);
        found.SizeMl.ShouldBe(product.SizeMl);
        found.Gender.ShouldBe(product.Gender);
    }

    [Fact]
    public async Task AddReview_SavedReview_IsReadBackAndCanBeRenewed()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        var product = NewProduct(brand, capturedAt: _syncStart);
        context.Brands.Add(brand);
        context.Products.Add(product);
        await context.SaveChangesAsync(Token);
        var store = new PricingAlertStore(context);
        store.AddReview(AlertReview.Create(product.Id, PricingAlertKind.CostChange, "1000.00>1200.00", "Nelly", _syncStart));
        await store.SaveChangesAsync(Token);

        var tracked = (await store.FindReviewsForUpdateAsync([product.Id], Token)).ShouldHaveSingleItem();
        tracked.Renew("1200.00>1500.00", "Ana", _syncStart.AddDays(1));
        await store.SaveChangesAsync(Token);
        context.ChangeTracker.Clear();

        var review = (await store.GetReviewsAsync(Token)).Where(candidate => candidate.ProductId == product.Id).ShouldHaveSingleItem();
        review.Kind.ShouldBe(PricingAlertKind.CostChange);
        review.Fingerprint.ShouldBe("1200.00>1500.00");
        review.ReviewedBy.ShouldBe("Ana");
        review.ReviewedAt.ShouldBe(_syncStart.AddDays(1));
    }

    [Fact]
    public async Task RemoveReview_TrackedReview_IsGoneAfterSaving()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        var product = NewProduct(brand, capturedAt: _syncStart);
        context.Brands.Add(brand);
        context.Products.Add(product);
        await context.SaveChangesAsync(Token);
        var store = new PricingAlertStore(context);
        store.AddReview(AlertReview.Create(product.Id, PricingAlertKind.LowProfit, "25.00", "Nelly", _syncStart));
        await store.SaveChangesAsync(Token);

        store.RemoveReview((await store.FindReviewsForUpdateAsync([product.Id], Token)).ShouldHaveSingleItem());
        await store.SaveChangesAsync(Token);
        context.ChangeTracker.Clear();

        (await store.GetReviewsAsync(Token)).ShouldNotContain(review => review.ProductId == product.Id);
    }

    [Fact]
    public async Task AddReview_SecondReviewOfTheSameAlert_IsRefusedByTheDatabase()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        var product = NewProduct(brand, capturedAt: _syncStart);
        context.Brands.Add(brand);
        context.Products.Add(product);
        await context.SaveChangesAsync(Token);
        var store = new PricingAlertStore(context);
        store.AddReview(AlertReview.Create(product.Id, PricingAlertKind.LowProfit, "25.00", "Nelly", _syncStart));
        store.AddReview(AlertReview.Create(product.Id, PricingAlertKind.LowProfit, "30.00", "Ana", _syncStart));

        await Should.ThrowAsync<DbUpdateException>(() => store.SaveChangesAsync(Token));
    }

    [Fact]
    public async Task GetCostChangesOfLastSyncAsync_PriceRecordedInLastRun_ReturnsPreviousAndCurrentCost()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        var product = NewProduct(brand, regularPrice: 1000m, capturedAt: _syncStart.AddDays(-1));
        product.RecordSupplierPrice(1300m, 1200m, _syncStart.AddMinutes(5));
        context.Brands.Add(brand);
        context.Products.Add(product);
        context.SyncRuns.Add(SucceededRun(_syncStart));
        await context.SaveChangesAsync(Token);

        var changes = await new PricingAlertStore(context).GetCostChangesOfLastSyncAsync(Token);

        var change = changes.ShouldHaveSingleItem();
        change.ProductId.ShouldBe(product.Id);
        change.PreviousCost.ShouldBe(1000m);
        change.CurrentCost.ShouldBe(1200m);
        change.BrandName.ShouldBe(brand.Name);
    }

    [Fact]
    public async Task GetCostChangesOfLastSyncAsync_ChangeOnlyInAnEarlierRun_ReturnsNothing()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        var product = NewProduct(brand, capturedAt: _syncStart.AddDays(-2));
        product.RecordSupplierPrice(1300m, null, _syncStart.AddDays(-1));
        context.Brands.Add(brand);
        context.Products.Add(product);
        context.SyncRuns.AddRange(SucceededRun(_syncStart.AddDays(-1).AddMinutes(-1)), SucceededRun(_syncStart));
        await context.SaveChangesAsync(Token);

        var changes = await new PricingAlertStore(context).GetCostChangesOfLastSyncAsync(Token);

        changes.ShouldBeEmpty();
    }

    [Fact]
    public async Task GetCostChangesOfLastSyncAsync_LaterRunFailed_UsesLastSuccessfulRun()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        var product = NewProduct(brand, capturedAt: _syncStart.AddDays(-1));
        product.RecordSupplierPrice(1300m, null, _syncStart.AddMinutes(5));
        context.Brands.Add(brand);
        context.Products.Add(product);
        var failedRun = SyncRun.Start(SyncTrigger.Scheduled, _syncStart.AddDays(1));
        failedRun.Fail(SyncFailureReason.TooManyFailedPages, _syncStart.AddDays(1).AddHours(1));
        context.SyncRuns.AddRange(SucceededRun(_syncStart), failedRun);
        await context.SaveChangesAsync(Token);

        var changes = await new PricingAlertStore(context).GetCostChangesOfLastSyncAsync(Token);

        changes.ShouldHaveSingleItem().ProductId.ShouldBe(product.Id);
    }

    [Fact]
    public async Task GetCostChangesOfLastSyncAsync_ProductCreatedInLastRun_HasNoPreviousCostToCompare()
    {
        await using var context = database.CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(Token);
        var brand = NewBrand();
        context.Brands.Add(brand);
        context.Products.Add(NewProduct(brand, capturedAt: _syncStart.AddMinutes(5)));
        context.SyncRuns.Add(SucceededRun(_syncStart));
        await context.SaveChangesAsync(Token);

        var changes = await new PricingAlertStore(context).GetCostChangesOfLastSyncAsync(Token);

        changes.ShouldBeEmpty();
    }

    private static SyncRun SucceededRun(DateTimeOffset startedAt)
    {
        var run = SyncRun.Start(SyncTrigger.Scheduled, startedAt);
        run.Complete(new SyncChangeCounts(0, 0, 0, 0), startedAt.AddHours(1));
        return run;
    }
}
