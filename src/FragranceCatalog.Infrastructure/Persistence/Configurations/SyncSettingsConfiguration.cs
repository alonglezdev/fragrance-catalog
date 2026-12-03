using FragranceCatalog.Domain.Sync;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FragranceCatalog.Infrastructure.Persistence.Configurations;

internal sealed class SyncSettingsConfiguration : IEntityTypeConfiguration<SyncSettings>
{
    public void Configure(EntityTypeBuilder<SyncSettings> builder)
    {
        builder.ToTable("sync_settings", table =>
            table.HasCheckConstraint("ck_sync_settings_single_row", $"id = {SyncSettings.SingletonId}"));
        builder.HasKey(settings => settings.Id);
        builder.Property(settings => settings.Id).ValueGeneratedNever();

        builder.HasData(SyncSettings.CreateDefault());
    }
}
