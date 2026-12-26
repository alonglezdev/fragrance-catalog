using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Pricing;
using FragranceCatalog.Domain.Products;
using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Application.Tests.Catalog;

public sealed class CatalogUseCaseTests
{
    private const string Number = "523312345678";

    private static readonly DateTimeOffset _now = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);

    private readonly FakeCatalogStore _store = new();
    private readonly FakePricingStore _pricing = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task SearchCatalog_Product_ReturnsCalculatedPriceAndPublicData()
    {
        var record = Record("Asad", 775m);
        _store.Products.Add(record);

        var page = await SearchAsync(new SearchCatalogRequest());

        var product = page.Items.ShouldHaveSingleItem();
        product.Price.ShouldBe(975m);
        product.Slug.ShouldBe(record.Slug.Value);
        product.BrandSlug.ShouldBe(record.BrandSlug.Value);
        product.MainImageUrl.ShouldBe(record.MainImageUrl);
    }

    [Fact]
    public async Task SearchCatalog_NameWithBrandSizeAndGender_ReturnsFullNameAndDisplayName()
    {
        _store.Products.Add(Record("Lattafa Asad Elixir EDP 100ml Caballero", 775m));

        var page = await SearchAsync(new SearchCatalogRequest());

        var product = page.Items.ShouldHaveSingleItem();
        product.Name.ShouldBe("Lattafa Asad Elixir EDP 100ml Caballero");
        product.DisplayName.ShouldBe("Asad Elixir EDP");
    }

    [Fact]
    public async Task SearchCatalog_GiftSet_ReturnsItsTitleAndPieces()
    {
        _store.Products.Add(Record("Lattafa Yara & Yara Candy Estuche 2 Piezas EDP 100ml + EDP 100ml Dama", 775m));

        var page = await SearchAsync(new SearchCatalogRequest());

        var product = page.Items.ShouldHaveSingleItem();
        product.DisplayName.ShouldBe("Yara & Yara Candy EDP");
        product.IsGiftSet.ShouldBeTrue();
        product.PieceCount.ShouldBe(2);
        product.Pieces.ShouldBe(["EDP 100ml", "EDP 100ml"]);
    }

    [Fact]
    public async Task SearchCatalog_SingleItem_IsNotAGiftSet()
    {
        _store.Products.Add(Record("Lattafa Asad Elixir EDP 100ml Caballero", 775m));

        var page = await SearchAsync(new SearchCatalogRequest());

        var product = page.Items.ShouldHaveSingleItem();
        product.IsGiftSet.ShouldBeFalse();
        product.PieceCount.ShouldBeNull();
        product.Pieces.ShouldBeEmpty();
    }

    [Fact]
    public async Task SearchCatalog_NameWithItsBrandAfterBy_RemovesTheBrandFromTheDisplayName()
    {
        _store.Products.Add(Record("Yara by Lattafa EDP 100ml Caballero", 775m));

        var page = await SearchAsync(new SearchCatalogRequest());

        var product = page.Items.ShouldHaveSingleItem();
        product.Name.ShouldBe("Yara by Lattafa EDP 100ml Caballero");
        product.DisplayName.ShouldBe("Yara EDP");
    }

    [Fact]
    public async Task SearchCatalog_RuleShownAsOffer_ShowsPriceWithoutItCrossedOut()
    {
        var record = Record("Asad", 775m);
        _pricing.Rules.Add(PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 900m, null, null, _now, showAsOffer: true));
        _store.Products.Add(record);

        var page = await SearchAsync(new SearchCatalogRequest());

        var product = page.Items.ShouldHaveSingleItem();
        product.Price.ShouldBe(900m);
        product.CompareAtPrice.ShouldBe(975m);
        product.IsOnSale.ShouldBeTrue();
    }

    [Fact]
    public async Task SearchCatalog_RuleNotShownAsOffer_IsNotOnSale()
    {
        var record = Record("Asad", 775m);
        _pricing.Rules.Add(PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 900m, null, null, _now));
        _store.Products.Add(record);

        var page = await SearchAsync(new SearchCatalogRequest());

        var product = page.Items.ShouldHaveSingleItem();
        product.CompareAtPrice.ShouldBeNull();
        product.IsOnSale.ShouldBeFalse();
    }

    [Fact]
    public async Task SearchCatalog_OnSaleOnly_KeepsOnlyProductsWithAnOffer()
    {
        var onOffer = Record("Asad", 775m);
        _pricing.Rules.Add(PricingRule.ForProduct(onOffer.Id, PriceAction.FixedPrice, 900m, null, null, _now, showAsOffer: true));
        _store.Products.Add(onOffer);
        _store.Products.Add(Record("Khamrah", 775m));

        var page = await SearchAsync(new SearchCatalogRequest(IsOnSaleOnly: true));

        page.Items.ShouldHaveSingleItem().Name.ShouldBe("Asad");
        page.TotalCount.ShouldBe(1);
    }

    [Fact]
    public async Task SearchCatalog_GiftSetOnly_KeepsOnlyGiftSets()
    {
        _store.Products.Add(Record("Asad Estuche 3 Piezas EDP 100ml + Locion 100ml + Miniatura 10ml", 775m));
        _store.Products.Add(Record("Khamrah EDP 100ml Unisex", 775m));

        var page = await SearchAsync(new SearchCatalogRequest(IsGiftSetOnly: true));

        page.Items.ShouldHaveSingleItem().IsGiftSet.ShouldBeTrue();
        page.TotalCount.ShouldBe(1);
    }

    [Fact]
    public async Task SearchCatalog_GiftSetOnlyAndOnSaleOnly_KeepsOnlyGiftSetsOnOffer()
    {
        var giftSetOnOffer = Record("Asad Estuche 2 Piezas EDP 100ml + Locion 100ml", 775m);
        _pricing.Rules.Add(PricingRule.ForProduct(giftSetOnOffer.Id, PriceAction.FixedPrice, 900m, null, null, _now, showAsOffer: true));
        _store.Products.Add(giftSetOnOffer);
        _store.Products.Add(Record("Yara Estuche 2 Piezas EDP 100ml + Locion 100ml", 775m));

        var page = await SearchAsync(new SearchCatalogRequest(IsOnSaleOnly: true, IsGiftSetOnly: true));

        page.Items.ShouldHaveSingleItem().Slug.ShouldBe(giftSetOnOffer.Slug.Value);
    }

    [Fact]
    public async Task SearchCatalog_ProductRule_PriceMatchesTheRule()
    {
        var record = Record("Asad", 775m);
        _pricing.Rules.Add(PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 1500m, null, null, _now));
        _store.Products.Add(record);

        var page = await SearchAsync(new SearchCatalogRequest());

        page.Items.ShouldHaveSingleItem().Price.ShouldBe(1500m);
    }

    [Fact]
    public async Task SearchCatalog_WhatsAppConfigured_EveryProductHasItsLink()
    {
        _store.Settings.Update("Noreli", Number, "{price}");
        _store.Products.Add(Record("Asad", 775m));

        var page = await SearchAsync(new SearchCatalogRequest());

        page.Items.ShouldHaveSingleItem().WhatsAppUrl.ShouldBe($"https://wa.me/{Number}?text=%24975");
    }

    [Fact]
    public async Task SearchCatalog_NoWhatsAppNumber_LinkIsNull()
    {
        _store.Products.Add(Record("Asad", 775m));

        var page = await SearchAsync(new SearchCatalogRequest());

        page.Items.ShouldHaveSingleItem().WhatsAppUrl.ShouldBeNull();
    }

    [Fact]
    public async Task SearchCatalog_PriceRange_FiltersByCalculatedPriceNotCost()
    {
        _store.Products.AddRange([Record("Barato", 700m), Record("Medio", 800m), Record("Caro", 2000m)]);

        var page = await SearchAsync(new SearchCatalogRequest(MinPrice: 900m, MaxPrice: 950m));

        page.Items.ShouldHaveSingleItem().Name.ShouldBe("Barato");
    }

    [Fact]
    public async Task SearchCatalog_PriceRangeLimits_AreInclusive()
    {
        _store.Products.AddRange([Record("A", 700m), Record("B", 800m)]);

        var page = await SearchAsync(new SearchCatalogRequest(MinPrice: 900m, MaxPrice: 1000m));

        page.TotalCount.ShouldBe(2);
    }

    [Fact]
    public async Task SearchCatalog_PriceAscending_SortsByCalculatedPrice()
    {
        var withHighRule = Record("Regla", 100m);
        _pricing.Rules.Add(PricingRule.ForProduct(withHighRule.Id, PriceAction.FixedPrice, 5000m, null, null, _now));
        _store.Products.AddRange([withHighRule, Record("Caro", 2000m), Record("Barato", 700m)]);

        var page = await SearchAsync(new SearchCatalogRequest(Sort: CatalogSort.PriceAscending));

        page.Items.Select(product => product.Name).ShouldBe(["Barato", "Caro", "Regla"]);
    }

    [Fact]
    public async Task SearchCatalog_PriceDescending_SortsByCalculatedPrice()
    {
        _store.Products.AddRange([Record("Barato", 700m), Record("Caro", 2000m)]);

        var page = await SearchAsync(new SearchCatalogRequest(Sort: CatalogSort.PriceDescending));

        page.Items.Select(product => product.Name).ShouldBe(["Caro", "Barato"]);
    }

    [Fact]
    public async Task SearchCatalog_SamePrice_BreaksTieByNameSoPagesAreStable()
    {
        _store.Products.AddRange([Record("Beta", 700m), Record("Alfa", 700m)]);

        var page = await SearchAsync(new SearchCatalogRequest(Sort: CatalogSort.PriceAscending));

        page.Items.Select(product => product.Name).ShouldBe(["Alfa", "Beta"]);
    }

    [Fact]
    public async Task SearchCatalog_DefaultOrder_IsByName()
    {
        _store.Products.AddRange([Record("beta", 700m), Record("Alfa", 2000m)]);

        var page = await SearchAsync(new SearchCatalogRequest());

        page.Items.Select(product => product.Name).ShouldBe(["Alfa", "beta"]);
    }

    [Fact]
    public async Task SearchCatalog_SecondPage_ReturnsItsItemsAndTotals()
    {
        _store.Products.AddRange(Enumerable.Range(1, 5).Select(number => Record($"Perfume {number}", 700m)));

        var page = await SearchAsync(new SearchCatalogRequest(Page: 2, PageSize: 2));

        page.Items.Select(product => product.Name).ShouldBe(["Perfume 3", "Perfume 4"]);
        page.TotalCount.ShouldBe(5);
        page.TotalPages.ShouldBe(3);
        page.Page.ShouldBe(2);
        page.PageSize.ShouldBe(2);
    }

    [Fact]
    public async Task SearchCatalog_PagePastTheEnd_IsEmptyAndKeepsTotals()
    {
        _store.Products.Add(Record("Asad", 700m));

        var page = await SearchAsync(new SearchCatalogRequest(Page: 9));

        page.Items.ShouldBeEmpty();
        page.TotalCount.ShouldBe(1);
        page.TotalPages.ShouldBe(1);
    }

    [Fact]
    public async Task SearchCatalog_PriceFilter_TotalsCountOnlyWhatMatches()
    {
        _store.Products.AddRange([Record("A", 700m), Record("B", 2000m), Record("C", 2000m)]);

        var page = await SearchAsync(new SearchCatalogRequest(MinPrice: 2000m, PageSize: 1));

        page.TotalCount.ShouldBe(2);
        page.TotalPages.ShouldBe(2);
    }

    [Fact]
    public async Task SearchCatalog_NoProducts_HasZeroPages()
    {
        var page = await SearchAsync(new SearchCatalogRequest());

        page.TotalPages.ShouldBe(0);
    }

    [Fact]
    public async Task SearchCatalog_DatabaseFilters_ArePassedToTheStore()
    {
        await SearchAsync(new SearchCatalogRequest("asad", "lattafa", Gender.Men));

        _store.ReceivedFilter.ShouldBe(new CatalogProductFilter("asad", Slug.FromText("lattafa"), Gender.Men));
    }

    [Fact]
    public async Task SearchCatalog_SeveralInvalidValues_ReturnsEveryError()
    {
        var request = new SearchCatalogRequest(BrandSlug: "NOT A SLUG", Gender: (Gender)99, MinPrice: 10m, MaxPrice: 1m, Sort: (CatalogSort)99, Page: 0, PageSize: 0);

        var result = await CreateSearch().ExecuteAsync(request, Token);

        result.Errors.Select(error => error.Code).ShouldBe(
        [
            CatalogErrors.InvalidPage,
            CatalogErrors.InvalidPageSize,
            CatalogErrors.InvalidPriceRange,
            CatalogErrors.InvalidBrandSlug,
            CatalogErrors.UnknownGender,
            CatalogErrors.UnknownSort,
        ]);
    }

    [Theory]
    [InlineData(SearchCatalogRequest.MaxPageSize + 1)]
    [InlineData(-1)]
    public async Task SearchCatalog_PageSizeOutOfRange_ReturnsInvalidPageSize(int pageSize)
    {
        var result = await CreateSearch().ExecuteAsync(new SearchCatalogRequest(PageSize: pageSize), Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(CatalogErrors.InvalidPageSize);
    }

    [Fact]
    public async Task SearchCatalog_NegativePrice_ReturnsInvalidPriceRange()
    {
        var result = await CreateSearch().ExecuteAsync(new SearchCatalogRequest(MinPrice: -1m), Token);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(CatalogErrors.InvalidPriceRange);
    }

    [Fact]
    public async Task GetProductBySlug_VisibleProduct_ReturnsDetailWithPriceAndLink()
    {
        _store.Settings.Update("Noreli", Number, "{price}");
        var record = Record("Asad", 775m);
        _store.Details.Add(new CatalogProductDetails(record, "Fragancia", ["https://cdn.example.com/a.jpg", "https://cdn.example.com/b.jpg"]));

        var result = await CreateGetProduct().ExecuteAsync(record.Slug.Value, Token);

        result.Value.Price.ShouldBe(975m);
        result.Value.Description.ShouldBe("Fragancia");
        result.Value.ImageUrls.Count.ShouldBe(2);
        result.Value.WhatsAppUrl.ShouldBe($"https://wa.me/{Number}?text=%24975");
    }

    [Fact]
    public async Task GetProductBySlug_DescriptionWithNotes_ReturnsThemApartFromTheDescription()
    {
        var record = Record("Asad", 775m);
        const string description = "Es una fragancia masculina.\nDetalles del producto:\n\nFamilia olfativa: Ámbar especiada\n" +
            "Notas de salida: Pimienta negra, tabaco\nNotas de corazón: Café, pachulí\nNotas de fondo: Vainilla, haba tonka y ámbar\nPresentación: 100 ml";
        _store.Details.Add(new CatalogProductDetails(record, description, []));

        var result = await CreateGetProduct().ExecuteAsync(record.Slug.Value, Token);

        result.Value.Family.ShouldBe("Ámbar especiada");
        result.Value.TopNotes.ShouldBe(["Pimienta negra", "Tabaco"]);
        result.Value.HeartNotes.ShouldBe(["Café", "Pachulí"]);
        result.Value.BaseNotes.ShouldBe(["Vainilla", "Haba tonka", "Ámbar"]);
        result.Value.Description.ShouldBe("Es una fragancia masculina.\nPresentación: 100 ml");
    }

    [Fact]
    public async Task GetProductBySlug_DescriptionWithoutNotes_ReturnsItUnchangedAndEmptyNotes()
    {
        var record = Record("Asad", 775m);
        _store.Details.Add(new CatalogProductDetails(record, "Fragancia", []));

        var result = await CreateGetProduct().ExecuteAsync(record.Slug.Value, Token);

        result.Value.Description.ShouldBe("Fragancia");
        result.Value.Family.ShouldBeNull();
        result.Value.TopNotes.ShouldBeEmpty();
        result.Value.HeartNotes.ShouldBeEmpty();
        result.Value.BaseNotes.ShouldBeEmpty();
    }

    [Fact]
    public async Task GetProductBySlug_NameWithBrandSizeAndGender_ShowsDisplayNameButMessageKeepsFullName()
    {
        _store.Settings.Update("Noreli", Number, "{product}");
        var record = Record("Lattafa Asad Elixir EDP 100ml Caballero", 775m);
        _store.Details.Add(new CatalogProductDetails(record, "Fragancia", []));

        var result = await CreateGetProduct().ExecuteAsync(record.Slug.Value, Token);

        result.Value.Name.ShouldBe("Lattafa Asad Elixir EDP 100ml Caballero");
        result.Value.DisplayName.ShouldBe("Asad Elixir EDP");
        result.Value.WhatsAppUrl.ShouldBe($"https://wa.me/{Number}?text={Uri.EscapeDataString("Lattafa Asad Elixir EDP 100ml Caballero")}");
    }

    [Fact]
    public async Task GetProductBySlug_GiftSet_ReturnsItsPiecesButMessageKeepsFullName()
    {
        _store.Settings.Update("Noreli", Number, "{product}");
        const string name = "Lattafa Pride Art of Universe Estuche 4 Piezas Unisex EDP 100ml + Miniaura 20ml + Body Spray 200ml + Atomizador recargable";
        var record = Record(name, 775m);
        _store.Details.Add(new CatalogProductDetails(record, "Fragancia", []));

        var result = await CreateGetProduct().ExecuteAsync(record.Slug.Value, Token);

        result.Value.DisplayName.ShouldBe("Pride Art of Universe EDP");
        result.Value.IsGiftSet.ShouldBeTrue();
        result.Value.PieceCount.ShouldBe(4);
        result.Value.Pieces.ShouldBe(["EDP 100ml", "Miniaura 20ml", "Body Spray 200ml", "Atomizador recargable"]);
        result.Value.WhatsAppUrl.ShouldBe($"https://wa.me/{Number}?text={Uri.EscapeDataString(name)}");
    }

    [Fact]
    public async Task GetProductBySlug_GiftSet_LeavesOutOfTheDescriptionWhatItIncludes()
    {
        var record = Record("212 Heroes Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 100ml + Miniatura 10ml", 1450m);
        const string description = "Es un set femenino, moderno y vibrante.\nDetalles del producto:• Familia olfativa: Floral frutal• Estilo: Fresco, juvenil, femenino y vibrante• Incluye: EDP 80ml + Loción Corporal 100ml + Miniatura 10ml• Presentación: Estuche de 3 piezas";
        _store.Details.Add(new CatalogProductDetails(record, description, []));

        var result = await CreateGetProduct().ExecuteAsync(record.Slug.Value, Token);

        result.Value.Family.ShouldBe("Floral frutal");
        result.Value.Description.ShouldBe("Es un set femenino, moderno y vibrante.\nEstilo: Fresco, juvenil, femenino y vibrante");
    }

    [Fact]
    public async Task GetProductBySlug_RuleShownAsOffer_ShowsPriceWithoutItCrossedOut()
    {
        var record = Record("Asad", 775m);
        _pricing.Rules.Add(PricingRule.ForProduct(record.Id, PriceAction.FixedPrice, 900m, null, null, _now, showAsOffer: true));
        _store.Details.Add(new CatalogProductDetails(record, "Fragancia", []));

        var result = await CreateGetProduct().ExecuteAsync(record.Slug.Value, Token);

        result.Value.CompareAtPrice.ShouldBe(975m);
        result.Value.IsOnSale.ShouldBeTrue();
    }

    [Theory]
    [InlineData("does-not-exist")]
    [InlineData("NOT A SLUG")]
    [InlineData("")]
    public async Task GetProductBySlug_UnknownOrMalformedSlug_ReturnsProductNotFound(string slug)
    {
        var result = await CreateGetProduct().ExecuteAsync(slug, Token);

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(CatalogErrors.ProductNotFound);
        error.Kind.ShouldBe(ErrorKind.NotFound);
    }

    [Fact]
    public async Task ListFeaturedProducts_FeaturedProducts_ReturnsThemPriced()
    {
        _store.Featured.Add(Record("Asad", 775m));

        var products = await new ListFeaturedProducts(_store, _pricing, new FixedTimeProvider(_now)).ExecuteAsync(Token);

        products.ShouldHaveSingleItem().Price.ShouldBe(975m);
    }

    [Fact]
    public async Task ListBrands_StoredBrands_ReturnsSlugAndName()
    {
        _store.Brands.Add(Brand.Create("Lattafa", Slug.FromText("Lattafa")));

        var brands = await new ListBrands(_store).ExecuteAsync(Token);

        brands.ShouldBe([new CatalogBrandDto("lattafa", "Lattafa")]);
    }

    [Fact]
    public async Task GetStoreInfo_NoNumber_ReportsNoWhatsApp()
    {
        var info = await new GetStoreInfo(_store).ExecuteAsync(Token);

        info.ShouldBe(new StoreInfoDto(StoreSettings.DefaultStoreName, false, null, null, null, null, null));
    }

    [Fact]
    public async Task GetStoreInfo_WithNumber_ReportsWhatsAppAndChatLink()
    {
        _store.Settings.Update("Mi Tienda", Number, "Hola");

        var info = await new GetStoreInfo(_store).ExecuteAsync(Token);

        info.ShouldBe(new StoreInfoDto("Mi Tienda", true, $"https://wa.me/{Number}", Number, null, null, null));
    }

    [Fact]
    public async Task GetStoreInfo_WithPublicContact_ReportsSocialLinksAndBusinessHours()
    {
        _store.Settings.UpdatePublicContact("https://www.instagram.com/noreli", "https://facebook.com/noreli", "Lunes a sábado de 10 a 7");

        var info = await new GetStoreInfo(_store).ExecuteAsync(Token);

        info.InstagramUrl.ShouldBe("https://www.instagram.com/noreli");
        info.FacebookUrl.ShouldBe("https://facebook.com/noreli");
        info.BusinessHours.ShouldBe("Lunes a sábado de 10 a 7");
    }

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

    private SearchCatalog CreateSearch() => new(_store, _pricing, new FixedTimeProvider(_now));

    private GetProductBySlug CreateGetProduct() => new(_store, _pricing, new FixedTimeProvider(_now));

    private async Task<CatalogPageDto> SearchAsync(SearchCatalogRequest request)
    {
        var result = await CreateSearch().ExecuteAsync(request, Token);
        return result.Value;
    }
}
