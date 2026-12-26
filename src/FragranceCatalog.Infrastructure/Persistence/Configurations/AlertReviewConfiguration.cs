using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Products;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FragranceCatalog.Infrastructure.Persistence.Configurations;

internal sealed class AlertReviewConfiguration : IEntityTypeConfiguration<AlertReview>
{
    private const int FingerprintMaxLength = 64;
    private const int ReviewedByMaxLength = 200;

    public void Configure(EntityTypeBuilder<AlertReview> builder)
    {
        builder.ToTable("alert_reviews");
        builder.HasKey(review => review.Id);
        builder.Property(review => review.Id).ValueGeneratedNever();
        builder.Property(review => review.Kind).IsStoredAsText();
        builder.Property(review => review.Fingerprint).HasMaxLength(FingerprintMaxLength);
        builder.Property(review => review.ReviewedBy).HasMaxLength(ReviewedByMaxLength);
        builder.HasIndex(review => new { review.ProductId, review.Kind }).IsUnique();
        builder.HasOne<Product>().WithMany().HasForeignKey(review => review.ProductId).OnDelete(DeleteBehavior.Cascade);
    }
}
