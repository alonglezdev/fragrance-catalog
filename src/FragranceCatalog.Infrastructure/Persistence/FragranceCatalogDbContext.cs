using FragranceCatalog.Domain.Alerts;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Store;
using FragranceCatalog.Domain.Suppliers;
using FragranceCatalog.Domain.Sync;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>
/// PostgreSQL unit of work for the catalog. Table and column names are snake_case; images, supplier prices
/// and sync errors are saved through their parent entity. It also holds the administrator accounts of ASP.NET Core Identity;
/// there are no roles because every account is an administrator.
/// </summary>
/// <param name="options">Provider and connection configured by <see cref="PersistenceServiceCollectionExtensions.AddPersistence"/>.</param>
public sealed class FragranceCatalogDbContext(DbContextOptions<FragranceCatalogDbContext> options) : IdentityUserContext<IdentityUser>(options)
{
    private const string UnaccentExtension = "unaccent";

    /// <summary>Suppliers whose catalogs are imported.</summary>
    public DbSet<Supplier> Suppliers => Set<Supplier>();

    /// <summary>Fragrance houses.</summary>
    public DbSet<Brand> Brands => Set<Brand>();

    /// <summary>Imported products, with their images and supplier price history.</summary>
    public DbSet<Product> Products => Set<Product>();

    /// <summary>The single row of store-wide pricing settings.</summary>
    public DbSet<PricingSettings> PricingSettings => Set<PricingSettings>();

    /// <summary>Base price range table.</summary>
    public DbSet<PriceRange> PriceRanges => Set<PriceRange>();

    /// <summary>Brand and product pricing exceptions.</summary>
    public DbSet<PricingRule> PricingRules => Set<PricingRule>();

    /// <summary>The single row of sync settings.</summary>
    public DbSet<SyncSettings> SyncSettings => Set<SyncSettings>();

    /// <summary>The single row of store identity and WhatsApp settings.</summary>
    public DbSet<StoreSettings> StoreSettings => Set<StoreSettings>();

    /// <summary>History of catalog syncs, with their errors.</summary>
    public DbSet<SyncRun> SyncRuns => Set<SyncRun>();

    /// <summary>Alerts an administrator already reviewed, with what they said, who and when.</summary>
    public DbSet<AlertReview> AlertReviews => Set<AlertReview>();

    /// <inheritdoc />
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasPostgresExtension(UnaccentExtension);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(FragranceCatalogDbContext).Assembly);
        SnakeCaseNaming.Apply(modelBuilder);
    }
}
