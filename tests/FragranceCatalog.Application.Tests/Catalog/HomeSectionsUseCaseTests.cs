using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Tests.Catalog;

public sealed class HomeSectionsUseCaseTests
{
    private static readonly DateTimeOffset _now = new(2026, 12, 12, 10, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset _firstSyncReadAt = _now.AddDays(-10);
    private static readonly DateTimeOffset _firstSyncFinishedAt = _firstSyncReadAt.AddMinutes(16);

    private readonly FakeCatalogStore _store = new();
    private readonly FakePricingStore _pricing = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ListNewArrivals_FirstLoadOnly_ReturnsEmpty()
    {
        _store.FirstSuccessfulSyncFinishedAt = _firstSyncFinishedAt;
        AddCreated("Asad", _firstSyncReadAt);
        AddCreated("Yara", _firstSyncReadAt);

        var products = await ListNewArrivalsAsync();

        products.ShouldBeEmpty();
    }

    [Fact]
    public async Task ListNewArrivals_NoSuccessfulSync_ReturnsEmpty()
    {
        AddCreated("Asad", _now.AddDays(-1));

        var products = await ListNewArrivalsAsync();

        products.ShouldBeEmpty();
    }

    [Fact]
    public async Task ListNewArrivals_AddedAfterFirstSync_ReturnsThemPricedNewestFirst()
    {
        _store.FirstSuccessfulSyncFinishedAt = _firstSyncFinishedAt;
        AddCreated("Asad", _firstSyncReadAt);
        AddCreated("Older", _now.AddDays(-5), cost: 775m);
        AddCreated("Newer", _now.AddDays(-1), cost: 775m);

        var products = await ListNewArrivalsAsync();

        products.Select(product => product.Name).ShouldBe(["Newer", "Older"]);
        products.ShouldAllBe(product => product.Price == 975m);
    }

    [Fact]
    public async Task ListNewArrivals_AddedBeforeThePeriod_StaysOut()
    {
        _store.FirstSuccessfulSyncFinishedAt = _now.AddDays(-90);
        AddCreated("Old", _now.AddDays(-ListNewArrivals.NewArrivalDays - 1));
        AddCreated("Recent", _now.AddDays(-ListNewArrivals.NewArrivalDays + 1));

        var products = await ListNewArrivalsAsync();

        products.ShouldHaveSingleItem().Name.ShouldBe("Recent");
    }

    [Fact]
    public async Task ListNewArrivals_MoreThanTheLimit_ReturnsOnlyTheNewest()
    {
        _store.FirstSuccessfulSyncFinishedAt = _firstSyncFinishedAt;
        var addedCount = ListNewArrivals.MaxProductCount + 3;
        for (var hour = 1; hour <= addedCount; hour++)
        {
            AddCreated($"Perfume {hour:D2}", _firstSyncFinishedAt.AddHours(hour));
        }

        var products = await ListNewArrivalsAsync();

        products.Count.ShouldBe(ListNewArrivals.MaxProductCount);
        products[0].Name.ShouldBe($"Perfume {addedCount:D2}");
    }

    [Fact]
    public async Task ListPopularBrands_SeveralBrands_OrdersByProductCountThenByName()
    {
        _store.BrandCounts.AddRange([BrandCount("Lattafa", 3), BrandCount("Armaf", 7), BrandCount("Afnan", 3)]);

        var brands = await new ListPopularBrands(_store).ExecuteAsync(Token);

        brands.ShouldBe([new PopularBrandDto("armaf", "Armaf", 7), new PopularBrandDto("afnan", "Afnan", 3), new PopularBrandDto("lattafa", "Lattafa", 3)]);
    }

    [Fact]
    public async Task ListPopularBrands_MoreThanTheLimit_ReturnsOnlyTheTopBrands()
    {
        var brandCount = ListPopularBrands.MaxBrandCount + 2;
        _store.BrandCounts.AddRange(Enumerable.Range(1, brandCount).Select(count => BrandCount($"Brand {count:D2}", count)));

        var brands = await new ListPopularBrands(_store).ExecuteAsync(Token);

        brands.Count.ShouldBe(ListPopularBrands.MaxBrandCount);
        brands[0].ProductCount.ShouldBe(brandCount);
        brands[^1].ProductCount.ShouldBe(brandCount - ListPopularBrands.MaxBrandCount + 1);
    }

    private static BrandProductCount BrandCount(string name, int visibleProductCount) => new(Slug.FromText(name), name, visibleProductCount);

    private void AddCreated(string name, DateTimeOffset createdAt, decimal cost = 1000m) =>
        _store.CreatedProducts.Add((Record(name, cost), createdAt));

    private static CatalogProductRecord Record(string name, decimal cost) => new(
        Guid.CreateVersion7(),
        Slug.FromText($"{name} {Guid.NewGuid():N}"),
        name,
        Guid.CreateVersion7(),
        "Lattafa",
        Slug.FromText("Lattafa"),
        Gender.Men,
        100,
        cost,
        "https://cdn.example.com/main.jpg");

    private Task<IReadOnlyList<CatalogProductDto>> ListNewArrivalsAsync() =>
        new ListNewArrivals(_store, _pricing, new FixedTimeProvider(_now)).ExecuteAsync(Token);
}
