using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Tests.Alerts;

public sealed class UndoPricingAlertReviewsTests
{
    private static readonly DateTimeOffset _now = new(2026, 12, 17, 18, 0, 0, TimeSpan.Zero);

    private readonly FakePricingStore _pricing = new();
    private readonly FakePricingAlertStore _alerts = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_ReviewedAlert_RemovesItsReviewAndCountsItAsPendingAgain()
    {
        var change = GetPricingAlertsTests.ChangeOf(1000m, 1300m);
        _alerts.CostChanges.Add(change);
        _alerts.Reviews.Add(ReviewOf(change, PricingAlertKind.CostChange));

        var result = await ExecuteAsync(new AlertKeyDto(change.ProductId, PricingAlertKind.CostChange));

        result.IsSuccess.ShouldBeTrue();
        result.Value!.PendingCount.ShouldBe(1);
        _alerts.Reviews.ShouldBeEmpty();
        _alerts.SaveCount.ShouldBe(1);
    }

    [Fact]
    public async Task ExecuteAsync_OtherKindOfTheSamePerfume_KeepsThatReview()
    {
        var change = GetPricingAlertsTests.ChangeOf(1000m, 1300m);
        _alerts.CostChanges.Add(change);
        var lowProfitReview = ReviewOf(change, PricingAlertKind.LowProfit);
        _alerts.Reviews.AddRange([ReviewOf(change, PricingAlertKind.CostChange), lowProfitReview]);

        await ExecuteAsync(new AlertKeyDto(change.ProductId, PricingAlertKind.CostChange));

        _alerts.Reviews.ShouldHaveSingleItem().ShouldBe(lowProfitReview);
    }

    [Fact]
    public async Task ExecuteAsync_AlertWithoutReview_SucceedsWithoutChanges()
    {
        var change = GetPricingAlertsTests.ChangeOf(1000m, 1300m);
        _alerts.CostChanges.Add(change);

        var result = await ExecuteAsync(new AlertKeyDto(change.ProductId, PricingAlertKind.CostChange));

        result.Value!.PendingCount.ShouldBe(1);
        _alerts.Reviews.ShouldBeEmpty();
    }

    [Fact]
    public async Task ExecuteAsync_EmptyRequest_FailsWithoutSaving()
    {
        var result = await ExecuteAsync();

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(AlertErrors.EmptyAlertReview);
        _alerts.SaveCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_UnknownKind_FailsAtItsPosition()
    {
        var result = await ExecuteAsync(new AlertKeyDto(Guid.CreateVersion7(), (PricingAlertKind)7));

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(AlertErrors.UnknownAlertKind);
        error.Position.ShouldBe(0);
    }

    private static AlertReview ReviewOf(CostChange change, PricingAlertKind kind) =>
        AlertReview.Create(change.ProductId, kind, PricingAlertFingerprint.OfCostChange(change.PreviousCost, change.CurrentCost), "Nelly", _now);

    private Task<Result<PendingAlertCountDto>> ExecuteAsync(params AlertKeyDto[] keys) =>
        new UndoPricingAlertReviews(new PricingAlertFinder(_pricing, _alerts, new FixedTimeProvider(_now)), _alerts)
            .ExecuteAsync(new AlertReviewRequest(keys), Token);
}
