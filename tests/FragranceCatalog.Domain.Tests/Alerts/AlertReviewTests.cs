using FragranceCatalog.Domain.Alerts;

namespace FragranceCatalog.Domain.Tests.Alerts;

public sealed class AlertReviewTests
{
    private static readonly DateTimeOffset _reviewedAt = new(2026, 12, 17, 12, 0, 0, TimeSpan.FromHours(-6));

    [Fact]
    public void Create_ValidReview_KeepsWhatWhoAndWhenInUniversalTime()
    {
        var productId = Guid.CreateVersion7();

        var review = AlertReview.Create(productId, PricingAlertKind.LowProfit, "25.00", " Nelly ", _reviewedAt);

        review.ProductId.ShouldBe(productId);
        review.Kind.ShouldBe(PricingAlertKind.LowProfit);
        review.ReviewedBy.ShouldBe("Nelly");
        review.ReviewedAt.ShouldBe(_reviewedAt);
        review.ReviewedAt.Offset.ShouldBe(TimeSpan.Zero);
    }

    [Fact]
    public void Create_EmptyProduct_Throws()
    {
        Should.Throw<ArgumentException>(() => AlertReview.Create(Guid.Empty, PricingAlertKind.LowProfit, "25.00", "Nelly", _reviewedAt));
    }

    [Fact]
    public void Create_UndefinedKind_Throws()
    {
        Should.Throw<ArgumentOutOfRangeException>(() => AlertReview.Create(Guid.CreateVersion7(), (PricingAlertKind)9, "25.00", "Nelly", _reviewedAt));
    }

    [Theory]
    [InlineData("", "Nelly")]
    [InlineData("25.00", " ")]
    public void Create_MissingFingerprintOrReviewer_Throws(string fingerprint, string reviewedBy)
    {
        Should.Throw<ArgumentException>(() => AlertReview.Create(Guid.CreateVersion7(), PricingAlertKind.LowProfit, fingerprint, reviewedBy, _reviewedAt));
    }

    [Fact]
    public void Covers_SameFingerprint_IsTrueAndOtherIsFalse()
    {
        var review = AlertReview.Create(Guid.CreateVersion7(), PricingAlertKind.CostChange, PricingAlertFingerprint.OfCostChange(1000m, 1200m), "Nelly", _reviewedAt);

        review.Covers(PricingAlertFingerprint.OfCostChange(1000m, 1200.00m)).ShouldBeTrue();
        review.Covers(PricingAlertFingerprint.OfCostChange(1200m, 1500m)).ShouldBeFalse();
    }

    [Fact]
    public void Renew_NewData_ReplacesWhatWhoAndWhen()
    {
        var review = AlertReview.Create(Guid.CreateVersion7(), PricingAlertKind.LowProfit, "25.00", "Ana", _reviewedAt);
        var later = _reviewedAt.AddDays(2);

        review.Renew("-40.00", "Nelly", later);

        review.Fingerprint.ShouldBe("-40.00");
        review.ReviewedBy.ShouldBe("Nelly");
        review.ReviewedAt.ShouldBe(later);
    }

    [Fact]
    public void OfLowProfit_AnyScale_WritesTheSameText()
    {
        PricingAlertFingerprint.OfLowProfit(25m).ShouldBe(PricingAlertFingerprint.OfLowProfit(25.000m));
        PricingAlertFingerprint.OfLowProfit(-40.5m).ShouldBe("-40.50");
    }
}
