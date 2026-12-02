using FragranceCatalog.Domain.Pricing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FragranceCatalog.Infrastructure.Persistence.Configurations;

internal sealed class PriceRangeConfiguration : IEntityTypeConfiguration<PriceRange>
{
    public void Configure(EntityTypeBuilder<PriceRange> builder)
    {
        builder.ToTable("price_ranges");
        builder.HasKey(range => range.Id);
        builder.Property(range => range.Id).ValueGeneratedNever();
        builder.Property(range => range.MinCost).IsMoney();
        builder.Property(range => range.MaxCost).IsMoney();
        builder.Property(range => range.Action).IsStoredAsText();
        builder.Property(range => range.Value).IsMoney();
        builder.Ignore(range => range.IsOpenEnded);
        SeedInitialRanges(builder);
    }

    private static void SeedInitialRanges(EntityTypeBuilder<PriceRange> builder) =>
        builder.HasData(
            new
            {
                Id = SeedData.FirstInitialPriceRangeId,
                MinCost = 0m,
                MaxCost = (decimal?)SeedData.InitialRangeBoundaryCost,
                Action = PriceAction.AddAmount,
                Value = SeedData.InitialLowCostMarkup,
            },
            new
            {
                Id = SeedData.SecondInitialPriceRangeId,
                MinCost = SeedData.InitialRangeBoundaryCost,
                MaxCost = (decimal?)null,
                Action = PriceAction.AddAmount,
                Value = SeedData.InitialHighCostMarkup,
            });
}
