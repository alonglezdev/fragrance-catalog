using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Application.Tests.Pricing;
using FragranceCatalog.Application.Tests.Sync;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Tests.Catalog;

public sealed class RelatedProductsUseCaseTests
{
    private const string FloralFruity = "Es una fragancia femenina.\nFamilia olfativa: Floral Frutal\nNotas de salida: Frambuesa";
    private const string FloralFruityWrittenOtherwise = "Detalles del producto:\n• Familia olfativa: floral-frutal.• Notas de fondo: Cedro";
    private const string WoodyAromatic = "Familia olfativa: Amaderada aromática";
    private const string WithoutFamily = "Una fragancia sin detalles.";

    private static readonly DateTimeOffset _now = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);
    private static readonly Guid _carolinaHerrera = Guid.CreateVersion7();
    private static readonly Guid _lattafa = Guid.CreateVersion7();

    private readonly FakeCatalogStore _store = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ListRelatedProducts_SameFamilyAndGender_ComesBeforeTheSameBrand()
    {
        var viewed = View(Record("212 Heroes EDP", _carolinaHerrera, Gender.Women), FloralFruity);
        AddCandidates(
            (Record("Good Girl EDP", _carolinaHerrera, Gender.Women), WoodyAromatic),
            (Record("Yara EDP", _lattafa, Gender.Women), FloralFruityWrittenOtherwise),
            (Record("Asad EDP", _lattafa, Gender.Men), FloralFruity));

        var related = await ListAsync(viewed);

        related.Select(product => product.Name).ShouldBe(["Yara EDP", "Good Girl EDP"]);
    }

    [Fact]
    public async Task ListRelatedProducts_SameFamilyOfSeveralBrands_PutsItsOwnBrandFirst()
    {
        var viewed = View(Record("Yara EDP", _lattafa, Gender.Women), FloralFruity);
        AddCandidates(
            (Record("212 Heroes EDP", _carolinaHerrera, Gender.Women), FloralFruity),
            (Record("Yara Candy EDP", _lattafa, Gender.Women), FloralFruity));

        var related = await ListAsync(viewed);

        related.Select(product => product.Name).ShouldBe(["Yara Candy EDP", "212 Heroes EDP"]);
    }

    [Fact]
    public async Task ListRelatedProducts_ManyOfItsBrandInTheFamily_TakesThreeAndThenOtherBrandsByClosestPrice()
    {
        var viewed = View(Record("Yara EDP", _lattafa, Gender.Women, cost: 775m), FloralFruity);
        AddCandidates(
            (Record("Yara Candy EDP", _lattafa, Gender.Women, cost: 790m), FloralFruity),
            (Record("Yara Moi EDP", _lattafa, Gender.Women, cost: 700m), FloralFruity),
            (Record("Yara Tous EDP", _lattafa, Gender.Women, cost: 600m), FloralFruity),
            (Record("Ana Abiyedh EDP", _lattafa, Gender.Women, cost: 500m), FloralFruity),
            (Record("Good Girl EDP", _carolinaHerrera, Gender.Women, cost: 2400m), FloralFruity),
            (Record("212 Heroes EDP", _carolinaHerrera, Gender.Women, cost: 760m), FloralFruity),
            (Record("212 VIP Rose EDP", _carolinaHerrera, Gender.Women, cost: 900m), FloralFruityWrittenOtherwise),
            (Record("CH EDP", _carolinaHerrera, Gender.Women, cost: 300m), FloralFruity),
            (Record("Very Good Girl EDP", _carolinaHerrera, Gender.Women, cost: 1500m), FloralFruity),
            (Record("212 Sexy EDP", _carolinaHerrera, Gender.Women, cost: 1000m), FloralFruity));

        var related = await ListAsync(viewed);

        related.Select(product => product.Name).ShouldBe(
        [
            "Yara Candy EDP",
            "Yara Moi EDP",
            "Yara Tous EDP",
            "212 Heroes EDP",
            "212 VIP Rose EDP",
            "212 Sexy EDP",
            "CH EDP",
            "Very Good Girl EDP",
        ]);
    }

    [Fact]
    public async Task ListRelatedProducts_FewInTheFamily_CompletesWithMoreOfItsBrandAndThenItsOtherFamilies()
    {
        var viewed = View(Record("Yara EDP", _lattafa, Gender.Women, cost: 775m), FloralFruity);
        AddCandidates(
            (Record("Yara Candy EDP", _lattafa, Gender.Women, cost: 790m), FloralFruity),
            (Record("Yara Moi EDP", _lattafa, Gender.Women, cost: 700m), FloralFruity),
            (Record("Yara Tous EDP", _lattafa, Gender.Women, cost: 600m), FloralFruity),
            (Record("Ana Abiyedh EDP", _lattafa, Gender.Women, cost: 500m), FloralFruity),
            (Record("212 Heroes EDP", _carolinaHerrera, Gender.Women, cost: 3000m), FloralFruity),
            (Record("Asad EDP", _lattafa, Gender.Men, cost: 800m), FloralFruity),
            (Record("Khamrah EDP", _lattafa, Gender.Women, cost: 1200m), WoodyAromatic));

        var related = await ListAsync(viewed);

        related.Select(product => product.Name).ShouldBe(
            ["Yara Candy EDP", "Yara Moi EDP", "Yara Tous EDP", "212 Heroes EDP", "Ana Abiyedh EDP", "Asad EDP", "Khamrah EDP"]);
    }

    [Fact]
    public async Task ListRelatedProducts_ProductItself_IsNeverSuggested()
    {
        var viewed = View(Record("212 Heroes EDP", _carolinaHerrera, Gender.Women), FloralFruity);
        AddCandidates((viewed, FloralFruity), (Record("Good Girl EDP", _carolinaHerrera, Gender.Women), FloralFruity));

        var related = await ListAsync(viewed);

        related.ShouldHaveSingleItem().Name.ShouldBe("Good Girl EDP");
    }

    [Fact]
    public async Task ListRelatedProducts_ProductWithoutFamily_SuggestsOnlyItsBrand()
    {
        var viewed = View(Record("212 Heroes EDP", _carolinaHerrera, Gender.Women), WithoutFamily);
        AddCandidates(
            (Record("Yara EDP", _lattafa, Gender.Women), WithoutFamily),
            (Record("Good Girl EDP", _carolinaHerrera, Gender.Women), FloralFruity));

        var related = await ListAsync(viewed);

        related.ShouldHaveSingleItem().Name.ShouldBe("Good Girl EDP");
    }

    [Fact]
    public async Task ListRelatedProducts_SameFamilyAndBrand_AppearsOnce()
    {
        var viewed = View(Record("212 Heroes EDP", _carolinaHerrera, Gender.Women), FloralFruity);
        AddCandidates((Record("Good Girl EDP", _carolinaHerrera, Gender.Women), FloralFruity));

        var related = await ListAsync(viewed);

        related.ShouldHaveSingleItem().Name.ShouldBe("Good Girl EDP");
    }

    [Fact]
    public async Task ListRelatedProducts_ManyCandidates_ReturnsAtMostTheLimitWithPrices()
    {
        var viewed = View(Record("212 Heroes EDP", _carolinaHerrera, Gender.Women), FloralFruity);
        AddCandidates(Enumerable.Range(1, 12).Select(number => (Record($"Perfume {number:00}", _lattafa, Gender.Women), FloralFruity)).ToArray());

        var related = await ListAsync(viewed);

        related.Count.ShouldBe(ListRelatedProducts.MaxRelatedProducts);
        related.ShouldAllBe(product => product.Price == 975m);
    }

    [Theory]
    [InlineData("no-existe")]
    [InlineData("Not A Slug")]
    public async Task ListRelatedProducts_UnknownOrMalformedSlug_ReturnsProductNotFound(string slug)
    {
        var result = await CreateUseCase().ExecuteAsync(slug, Token);

        result.IsSuccess.ShouldBeFalse();
        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(CatalogErrors.ProductNotFound);
    }

    private static CatalogProductRecord Record(string name, Guid brandId, Gender gender, decimal cost = 775m) => new(
        Guid.CreateVersion7(),
        Slug.FromText($"{name} {Guid.NewGuid():N}"),
        name,
        brandId,
        brandId == _lattafa ? "Lattafa" : "Carolina Herrera",
        Slug.FromText(brandId == _lattafa ? "Lattafa" : "Carolina Herrera"),
        gender,
        100,
        cost,
        null);

    private CatalogProductRecord View(CatalogProductRecord record, string description)
    {
        _store.Details.Add(new CatalogProductDetails(record, description, []));
        return record;
    }

    private void AddCandidates(params (CatalogProductRecord Product, string Description)[] candidates) =>
        _store.RelatedCandidates.AddRange(candidates.Select(candidate => new RelatedProductCandidate(candidate.Product, candidate.Description)));

    private ListRelatedProducts CreateUseCase() => new(_store, new FakePricingStore(), new FixedTimeProvider(_now));

    private async Task<IReadOnlyList<CatalogProductDto>> ListAsync(CatalogProductRecord viewed) =>
        (await CreateUseCase().ExecuteAsync(viewed.Slug.Value, Token)).Value;
}
