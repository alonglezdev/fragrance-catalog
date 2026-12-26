using FragranceCatalog.Application.Alerts;
using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Application.Tests.Alerts;

public sealed class ReviewPricingAlertsTests
{
    private static readonly DateTimeOffset _now = new(2026, 12, 17, 18, 0, 0, TimeSpan.Zero);

    private readonly FakePricingStore _pricing = new();
    private readonly FakePricingAlertStore _alerts = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_PendingAlert_KeepsWhoReviewedWhatAndAnswersThePendingCount()
    {
        var reviewed = GetPricingAlertsTests.ChangeOf(1000m, 1300m);
        _alerts.CostChanges.AddRange([reviewed, GetPricingAlertsTests.ChangeOf(1000m, 700m)]);

        var result = await ExecuteAsync(new AlertKeyDto(reviewed.ProductId, PricingAlertKind.CostChange));

        result.IsSuccess.ShouldBeTrue();
        result.Value!.PendingCount.ShouldBe(1);
        var review = _alerts.Reviews.ShouldHaveSingleItem();
        review.ProductId.ShouldBe(reviewed.ProductId);
        review.Fingerprint.ShouldBe(PricingAlertFingerprint.OfCostChange(1000m, 1300m));
        review.ReviewedBy.ShouldBe("Nelly");
        review.ReviewedAt.ShouldBe(_now);
        _alerts.SaveCount.ShouldBe(1);
    }

    [Fact]
    public async Task ExecuteAsync_AlertReviewedBeforeWithOtherData_RenewsTheSameReview()
    {
        var change = GetPricingAlertsTests.ChangeOf(1200m, 1500m);
        _alerts.CostChanges.Add(change);
        _alerts.Reviews.Add(AlertReview.Create(change.ProductId, PricingAlertKind.CostChange, PricingAlertFingerprint.OfCostChange(1000m, 1200m), "Ana", _now.AddDays(-3)));

        var result = await ExecuteAsync(new AlertKeyDto(change.ProductId, PricingAlertKind.CostChange));

        result.Value!.PendingCount.ShouldBe(0);
        var review = _alerts.Reviews.ShouldHaveSingleItem();
        review.Fingerprint.ShouldBe(PricingAlertFingerprint.OfCostChange(1200m, 1500m));
        review.ReviewedBy.ShouldBe("Nelly");
    }

    [Fact]
    public async Task ExecuteAsync_EmptyRequest_FailsWithoutSaving()
    {
        var result = await new ReviewPricingAlerts(Finder(), _alerts, new FixedTimeProvider(_now))
            .ExecuteAsync(new AlertReviewRequest([]), "Nelly", Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(AlertErrors.EmptyAlertReview);
        _alerts.SaveCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_TooManyAlerts_FailsWithTheLimit()
    {
        var keys = Enumerable.Range(0, ReviewPricingAlerts.MaxAlertCount + 1)
            .Select(_ => new AlertKeyDto(Guid.CreateVersion7(), PricingAlertKind.LowProfit))
            .ToArray();

        var result = await ExecuteAsync(keys);

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(AlertErrors.AlertReviewTooLarge);
        error.Value.ShouldBe("2000");
    }

    [Fact]
    public async Task ExecuteAsync_UnknownKind_FailsAtItsPosition()
    {
        var result = await ExecuteAsync(new AlertKeyDto(Guid.CreateVersion7(), (PricingAlertKind)7));

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(AlertErrors.UnknownAlertKind);
        error.Position.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_AlertThatNoLongerExists_ReviewsNothing()
    {
        var change = GetPricingAlertsTests.ChangeOf(1000m, 1300m);
        _alerts.CostChanges.Add(change);
        var missing = Guid.CreateVersion7();

        var result = await ExecuteAsync(
            new AlertKeyDto(change.ProductId, PricingAlertKind.CostChange),
            new AlertKeyDto(missing, PricingAlertKind.LowProfit));

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(AlertErrors.AlertNotFound);
        error.Kind.ShouldBe(ErrorKind.NotFound);
        error.Value.ShouldBe(missing.ToString());
        error.Position.ShouldBe(1);
        _alerts.Reviews.ShouldBeEmpty();
        _alerts.SaveCount.ShouldBe(0);
    }

    private PricingAlertFinder Finder() => new(_pricing, _alerts, new FixedTimeProvider(_now));

    private Task<Result<PendingAlertCountDto>> ExecuteAsync(params AlertKeyDto[] keys) =>
        new ReviewPricingAlerts(Finder(), _alerts, new FixedTimeProvider(_now)).ExecuteAsync(new AlertReviewRequest(keys), "Nelly", Token);
}
