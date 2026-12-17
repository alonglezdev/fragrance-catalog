using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Catalog;
using FragranceCatalog.Infrastructure.Pricing;
using FragranceCatalog.Infrastructure.Tests.Persistence;
using static FragranceCatalog.Infrastructure.Tests.Persistence.CatalogTestData;

namespace FragranceCatalog.Infrastructure.Tests.Catalog;

public sealed class CatalogStoreTests(PostgresDatabaseFixture database)
{
    private const string MainImageUrl = "https://cdn.example.com/main.jpg";
    private const string SideImageUrl = "https://cdn.example.com/side.jpg";

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ListVisibleProductsAsync_HiddenDiscontinuedAndSoldOut_OnlyReturnsVisibleOne()
    {
        var brand = NewBrand();
        var visible = NewProduct(brand);
        var hidden = NewProduct(brand);
        hidden.Hide();
        var discontinued = NewProduct(brand);
        discontinued.MarkAsDiscontinued();
        await SaveAsync(brand, visible, hidden, discontinued, NewProduct(brand, isAvailable: false));

        var records = await ListAsync(ForBrand(brand));

        records.ShouldHaveSingleItem().Id.ShouldBe(visible.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_Product_ReturnsCurrentCostMainImageAndBrand()
    {
        var brand = NewBrand();
        var product = NewProduct(brand, regularPrice: 1000m);
        product.RecordSupplierPrice(1200m, 1100m, CapturedAt.AddDays(1));
        product.ReplaceImages([MainImageUrl, SideImageUrl]);
        await SaveAsync(brand, product);

        var records = await ListAsync(ForBrand(brand));

        var record = records.ShouldHaveSingleItem();
        record.Cost.ShouldBe(1100m);
        record.MainImageUrl.ShouldBe(MainImageUrl);
        record.BrandName.ShouldBe(brand.Name);
        record.BrandSlug.ShouldBe(brand.Slug);
        record.Slug.ShouldBe(product.Slug);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_SupplierOfferEnded_CostIsTheRegularPrice()
    {
        var brand = NewBrand();
        var product = NewProduct(brand, salePrice: 900m);
        product.RecordSupplierPrice(1000m, null, CapturedAt.AddDays(1));
        await SaveAsync(brand, product);

        var records = await ListAsync(ForBrand(brand));

        records.ShouldHaveSingleItem().Cost.ShouldBe(1000m);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_ProductWithoutImages_HasNoMainImage()
    {
        var brand = NewBrand();
        await SaveAsync(brand, NewProduct(brand));

        var records = await ListAsync(ForBrand(brand));

        records.ShouldHaveSingleItem().MainImageUrl.ShouldBeNull();
    }

    [Fact]
    public async Task ListVisibleProductsAsync_SearchInDifferentCase_FindsByName()
    {
        var marker = Unique("Asad");
        var brand = NewBrand();
        var product = NewProduct(brand, $"Elixir {marker} EDP");
        await SaveAsync(brand, product, NewProduct(brand));

        var records = await ListAsync(new CatalogProductFilter(marker.ToUpperInvariant(), null, null));

        records.ShouldHaveSingleItem().Id.ShouldBe(product.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_SearchBrandName_FindsProductsWithoutItInTheirName()
    {
        var brand = NewBrand(Unique("Lattafa"));
        var product = NewProduct(brand, "Asad EDP");
        var otherBrand = NewBrand();
        await SaveAsync(brand, product);
        await SaveAsync(otherBrand, NewProduct(otherBrand, "Asad EDP"));

        var records = await ListAsync(new CatalogProductFilter(brand.Name.ToUpperInvariant(), null, null));

        records.ShouldHaveSingleItem().Id.ShouldBe(product.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_SearchWithWildcard_TreatsItAsText()
    {
        var marker = Unique("wild");
        var brand = NewBrand();
        var withPercent = NewProduct(brand, $"{marker} 100%");
        await SaveAsync(brand, withPercent, NewProduct(brand, $"{marker} 1000"));

        var records = await ListAsync(new CatalogProductFilter($"{marker} 100%", null, null));

        records.ShouldHaveSingleItem().Id.ShouldBe(withPercent.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_WordsOfBrandAndNameInAnyOrder_FindsTheProduct()
    {
        var marker = Unique("ch");
        var brand = NewBrand($"Carolina Herrera {marker}");
        var product = NewProduct(brand, "212 VIP Men EDT 100ml Caballero");
        await SaveAsync(brand, product, NewProduct(brand, "Good Girl EDP 80ml Dama"));

        var records = await ListAsync(new CatalogProductFilter($"212  {marker.ToUpperInvariant()} herrera carolina", null, null));

        records.ShouldHaveSingleItem().Id.ShouldBe(product.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_OneWordFoundNowhere_FindsNothing()
    {
        var marker = Unique("ch");
        var brand = NewBrand($"Carolina Herrera {marker}");
        await SaveAsync(brand, NewProduct(brand, "212 VIP Men EDT 100ml Caballero"));

        var records = await ListAsync(new CatalogProductFilter($"{marker} 212 rosé", null, null));

        records.ShouldBeEmpty();
    }

    [Theory]
    [InlineData("Loción Corporal", "locion")]
    [InlineData("Locion Corporal", "LOCIÓN")]
    [InlineData("Gel de Baño", "bano")]
    public async Task ListVisibleProductsAsync_SearchWithOrWithoutAccents_FindsTheNameEitherWay(string nameStart, string search)
    {
        var marker = Unique("accent");
        var brand = NewBrand();
        var product = NewProduct(brand, $"{nameStart} {marker} 100ml");
        await SaveAsync(brand, product, NewProduct(brand, $"Body Mist {marker} 250ml"));

        var records = await ListAsync(new CatalogProductFilter($"{search} {marker}", null, null));

        records.ShouldHaveSingleItem().Id.ShouldBe(product.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_BrandWithAccentsSearchedWithout_FindsItsProducts()
    {
        var brand = NewBrand(Unique("Lancôme"));
        var product = NewProduct(brand, "La Vie Est Belle EDP 100ml Dama");
        await SaveAsync(brand, product);

        var records = await ListAsync(new CatalogProductFilter($"{brand.Name.Replace('ô', 'o')} belle", null, null));

        records.ShouldHaveSingleItem().Id.ShouldBe(product.Id);
    }

    [Fact]
    public async Task ListRelatedCandidatesAsync_Product_ReturnsVisibleProductsOfTheSameGenderOrBrandWithDescriptions()
    {
        const string description = "Familia olfativa: Floral Frutal\nNotas de salida: Frambuesa";
        var brand = NewBrand();
        var otherBrand = NewBrand();
        var viewed = NewProduct(brand, gender: Gender.Unisex);
        var sameBrandOtherGender = NewProduct(brand, gender: Gender.Women, description: description);
        var sameGenderOtherBrand = NewProduct(otherBrand, gender: Gender.Unisex, description: description);
        var otherBrandAndGender = NewProduct(otherBrand, gender: Gender.Women);
        var hidden = NewProduct(brand, gender: Gender.Unisex);
        hidden.Hide();
        await SaveAsync(brand, viewed, sameBrandOtherGender, hidden);
        await SaveAsync(otherBrand, sameGenderOtherBrand, otherBrandAndGender);
        var viewedRecord = (await ListAsync(ForBrand(brand))).Single(record => record.Id == viewed.Id);
        await using var context = database.CreateDbContext();

        var candidates = await new CatalogStore(context).ListRelatedCandidatesAsync(viewedRecord, Token);

        var byId = candidates.ToDictionary(candidate => candidate.Product.Id);
        byId[sameBrandOtherGender.Id].Description.ShouldBe(description);
        byId[sameGenderOtherBrand.Id].Description.ShouldBe(description);
        byId.Keys.ShouldNotContain(otherBrandAndGender.Id);
        byId.Keys.ShouldNotContain(hidden.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_BrandFilter_ExcludesOtherBrands()
    {
        var brand = NewBrand();
        var otherBrand = NewBrand();
        var product = NewProduct(brand);
        await SaveAsync(brand, product);
        await SaveAsync(otherBrand, NewProduct(otherBrand));

        var records = await ListAsync(ForBrand(brand));

        records.ShouldHaveSingleItem().Id.ShouldBe(product.Id);
    }

    [Fact]
    public async Task ListVisibleProductsAsync_GenderFilter_ReturnsOnlyThatAudience()
    {
        var brand = NewBrand();
        var forWomen = NewProduct(brand, gender: Gender.Women);
        await SaveAsync(brand, forWomen, NewProduct(brand, gender: Gender.Men));

        var records = await ListAsync(ForBrand(brand) with { Gender = Gender.Women });

        records.ShouldHaveSingleItem().Id.ShouldBe(forWomen.Id);
    }

    [Fact]
    public async Task ListFeaturedProductsAsync_FeaturedButHidden_StaysOut()
    {
        var brand = NewBrand();
        var featured = NewProduct(brand);
        featured.Feature();
        var featuredAndHidden = NewProduct(brand);
        featuredAndHidden.Feature();
        featuredAndHidden.Hide();
        await SaveAsync(brand, featured, featuredAndHidden, NewProduct(brand));
        await using var context = database.CreateDbContext();

        var records = await new CatalogStore(context).ListFeaturedProductsAsync(Token);

        records.ShouldContain(record => record.Id == featured.Id);
        records.ShouldNotContain(record => record.Id == featuredAndHidden.Id);
        records.Count(record => record.BrandId == brand.Id).ShouldBe(1);
    }

    [Fact]
    public async Task FindVisibleProductAsync_VisibleProduct_ReturnsDescriptionAndImagesInOrder()
    {
        var brand = NewBrand();
        var product = NewProduct(brand);
        product.ReplaceImages([MainImageUrl, SideImageUrl]);
        await SaveAsync(brand, product);
        await using var context = database.CreateDbContext();

        var details = await new CatalogStore(context).FindVisibleProductAsync(product.Slug, Token);

        details.ShouldNotBeNull();
        details.Description.ShouldBe("Fragancia");
        details.ImageUrls.ShouldBe([MainImageUrl, SideImageUrl]);
        details.Product.Id.ShouldBe(product.Id);
    }

    [Fact]
    public async Task FindVisibleProductAsync_HiddenProduct_ReturnsNull()
    {
        var brand = NewBrand();
        var product = NewProduct(brand);
        product.Hide();
        await SaveAsync(brand, product);
        await using var context = database.CreateDbContext();

        var details = await new CatalogStore(context).FindVisibleProductAsync(product.Slug, Token);

        details.ShouldBeNull();
    }

    [Fact]
    public async Task ListBrandsWithVisibleProductsAsync_BrandWithOnlyHiddenProducts_StaysOut()
    {
        var visibleBrand = NewBrand();
        var hiddenBrand = NewBrand();
        var hiddenProduct = NewProduct(hiddenBrand);
        hiddenProduct.Hide();
        await SaveAsync(visibleBrand, NewProduct(visibleBrand));
        await SaveAsync(hiddenBrand, hiddenProduct);
        await using var context = database.CreateDbContext();

        var brands = await new CatalogStore(context).ListBrandsWithVisibleProductsAsync(Token);

        brands.ShouldContain(brand => brand.Id == visibleBrand.Id);
        brands.ShouldNotContain(brand => brand.Id == hiddenBrand.Id);
    }

    [Fact]
    public async Task GetStoreSettingsAsync_MigratedDatabase_ReturnsTheRow()
    {
        await using var context = database.CreateDbContext();

        var settings = await new CatalogStore(context).GetStoreSettingsAsync(Token);

        settings.StoreName.ShouldNotBeNullOrWhiteSpace();
    }

    [Fact]
    public async Task SearchCatalog_RealStores_ReturnsPricedVisibleProductsOfTheBrand()
    {
        var brand = NewBrand();
        var hidden = NewProduct(brand, regularPrice: 500m);
        hidden.Hide();
        await SaveAsync(brand, NewProduct(brand, "Caro", regularPrice: 2000m), NewProduct(brand, "Barato", regularPrice: 775m), hidden);
        await using var context = database.CreateDbContext();
        var useCase = new SearchCatalog(new CatalogStore(context), new PricingStore(context), TimeProvider.System);

        var result = await useCase.ExecuteAsync(new SearchCatalogRequest(BrandSlug: brand.Slug.Value, Sort: CatalogSort.PriceDescending), Token);

        result.Value.Items.Select(product => (product.Name, product.Price)).ShouldBe([("Caro", 2300m), ("Barato", 975m)]);
        result.Value.TotalCount.ShouldBe(2);
    }

    [Fact]
    public async Task FindFirstSuccessfulSyncFinishedAtAsync_FailedAndSucceededRuns_ReturnsTheEarliestSuccess()
    {
        var earliestSuccessFinishedAt = new DateTimeOffset(1990, 1, 1, 6, 0, 0, TimeSpan.Zero);
        await SaveRunsAsync(
            FinishedRun(earliestSuccessFinishedAt.AddYears(-1), hasSucceeded: false),
            FinishedRun(earliestSuccessFinishedAt, hasSucceeded: true),
            FinishedRun(earliestSuccessFinishedAt.AddYears(1), hasSucceeded: true));
        await using var context = database.CreateDbContext();

        var finishedAt = await new CatalogStore(context).FindFirstSuccessfulSyncFinishedAtAsync(Token);

        finishedAt.ShouldBe(earliestSuccessFinishedAt);
    }

    [Fact]
    public async Task ListNewestVisibleProductsAsync_ProductsAroundTheCutoff_ReturnsVisibleOnesAfterItNewestFirst()
    {
        var cutoff = new DateTimeOffset(2100, 6, 1, 0, 0, 0, TimeSpan.Zero);
        var brand = NewBrand();
        var beforeCutoff = NewProduct(brand, capturedAt: cutoff);
        var older = NewProduct(brand, capturedAt: cutoff.AddDays(1));
        var middle = NewProduct(brand, capturedAt: cutoff.AddDays(2));
        var newest = NewProduct(brand, capturedAt: cutoff.AddDays(3));
        var hidden = NewProduct(brand, capturedAt: cutoff.AddDays(4));
        hidden.Hide();
        await SaveAsync(brand, beforeCutoff, older, middle, newest, hidden);
        await using var context = database.CreateDbContext();

        var records = await new CatalogStore(context).ListNewestVisibleProductsAsync(cutoff, 2, Token);

        records.Select(record => record.Id).ShouldBe([newest.Id, middle.Id]);
        records[0].BrandSlug.ShouldBe(brand.Slug);
    }

    [Fact]
    public async Task ListBrandProductCountsAsync_HiddenProducts_CountOnlyVisibleOnesAndSkipEmptyBrands()
    {
        var brand = NewBrand();
        var hidden = NewProduct(brand);
        hidden.Hide();
        await SaveAsync(brand, NewProduct(brand), NewProduct(brand), hidden);
        var brandWithOnlyHidden = NewBrand();
        var onlyProduct = NewProduct(brandWithOnlyHidden);
        onlyProduct.Hide();
        await SaveAsync(brandWithOnlyHidden, onlyProduct);
        await using var context = database.CreateDbContext();

        var counts = await new CatalogStore(context).ListBrandProductCountsAsync(Token);

        counts.ShouldContain(new BrandProductCount(brand.Slug, brand.Name, 2));
        counts.ShouldNotContain(count => count.Slug == brandWithOnlyHidden.Slug);
    }

    private static SyncRun FinishedRun(DateTimeOffset finishedAt, bool hasSucceeded)
    {
        var run = SyncRun.Start(SyncTrigger.Manual, finishedAt.AddMinutes(-15));
        if (hasSucceeded)
        {
            run.Complete(new SyncChangeCounts(0, 0, 0, 0), finishedAt);
        }
        else
        {
            run.Fail(SyncFailureReason.TooManyFailedPages, finishedAt);
        }

        return run;
    }

    private async Task SaveRunsAsync(params SyncRun[] runs)
    {
        await using var context = database.CreateDbContext();
        context.SyncRuns.AddRange(runs);
        await context.SaveChangesAsync(Token);
    }

    private static CatalogProductFilter ForBrand(Brand brand) => new(null, brand.Slug, null);

    private async Task<IReadOnlyList<CatalogProductRecord>> ListAsync(CatalogProductFilter filter)
    {
        await using var context = database.CreateDbContext();
        return await new CatalogStore(context).ListVisibleProductsAsync(filter, Token);
    }

    private async Task SaveAsync(Brand brand, params Product[] products)
    {
        await using var context = database.CreateDbContext();
        context.Brands.Add(brand);
        context.Products.AddRange(products);
        await context.SaveChangesAsync(Token);
    }
}
