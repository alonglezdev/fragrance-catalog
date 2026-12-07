using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Domain.Tests.Products;

public sealed class ProductDisplayNameTests
{
    [Theory]
    [InlineData("Lattafa Asad Elixir EDP 100ml Caballero", 100, Gender.Men, "Lattafa Asad Elixir EDP")]
    [InlineData("Dolce & Gabbana Light Blue Summer Vibes EDT 100ml Dama", 100, Gender.Women, "Dolce & Gabbana Light Blue Summer Vibes EDT")]
    [InlineData("Hawas Private Dulce Extrait de Parfum 100ml Unisex", 100, Gender.Unisex, "Hawas Private Dulce Extrait de Parfum")]
    [InlineData("Fahrenheit 200ml EDT Caballero", 200, Gender.Men, "Fahrenheit EDT")]
    [InlineData("Nautica Voyage N-83 EDT 100ml Caballero", 100, Gender.Men, "Nautica Voyage N-83 EDT")]
    [InlineData("Burberry London EDT 100ml Caballero Tela", 100, Gender.Men, "Burberry London EDT Tela")]
    public void Of_SingleProductName_RemovesSizeAndGender(string name, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_SizeForEachPiece_RemovesItWithEachUnitAndTidiesTheParentheses()
    {
        var displayName = ProductDisplayName.Of("Trio Hawas Private (Dulce, Luceo y Terra 100ml c/u)", 100, Gender.Unisex);

        displayName.ShouldBe("Trio Hawas Private (Dulce, Luceo y Terra)");
    }

    [Theory]
    [InlineData(
        "Million Gold Intense Estuche 3 Piezas Caballero EDP 100ml + Desodorante 150ml + Miniatura 10ml",
        100,
        Gender.Men,
        "Million Gold Intense Estuche 3 Piezas EDP 100ml + Desodorante 150ml + Miniatura 10ml")]
    [InlineData(
        "L'Interdit Estuche 2 Piezas Dama EDP 80ml + Lapiz Labial",
        80,
        Gender.Women,
        "L'Interdit Estuche 2 Piezas EDP 80ml + Lapiz Labial")]
    public void Of_SetOfPieces_KeepsEverySizeAndRemovesTheGender(string name, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_LongestSetName_OnlyRemovesTheGender()
    {
        const string name = "Bharara The Collection Miniatura Estuche 7 Piezas Caballero EDP 10ml King + EDP 10ml Double Bleu + EDP 10ml Bleu + EDP 10ml Don + EDP 10ml Niche Femme + EDP 10ml Niche + EDP 10ml Queen";

        var displayName = ProductDisplayName.Of(name, 10, Gender.Men);

        displayName.ShouldBe("Bharara The Collection Miniatura Estuche 7 Piezas EDP 10ml King + EDP 10ml Double Bleu + EDP 10ml Bleu + EDP 10ml Don + EDP 10ml Niche Femme + EDP 10ml Niche + EDP 10ml Queen");
    }

    [Theory]
    [InlineData("Khamrah", null, Gender.Unspecified, "Khamrah")]
    [InlineData("Tous Baby EDC 100ml", 100, Gender.Unspecified, "Tous Baby EDC")]
    [InlineData("Tous Kids Boy EDT 100ml Niño", 100, Gender.Unspecified, "Tous Kids Boy EDT Niño")]
    public void Of_NameWithoutSizeOrGender_KeepsWhatItHas(string name, int? sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_SizeDifferentFromTheProductSize_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("Asad EDP 100ml Caballero", 50, Gender.Men);

        displayName.ShouldBe("Asad EDP 100ml");
    }

    [Fact]
    public void Of_GenderWordOfAnotherAudience_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("Asad EDP 100ml Dama", 100, Gender.Men);

        displayName.ShouldBe("Asad EDP Dama");
    }

    [Fact]
    public void Of_GenderWordInsideAnotherWord_KeepsTheWord()
    {
        var displayName = ProductDisplayName.Of("Damasco Rose EDP 100ml MUJER", 100, Gender.Women);

        displayName.ShouldBe("Damasco Rose EDP");
    }

    [Fact]
    public void Of_SeparatorLeftAtTheEnd_RemovesIt()
    {
        var displayName = ProductDisplayName.Of("Asad EDP -  100ml / Caballero", 100, Gender.Men);

        displayName.ShouldBe("Asad EDP");
    }

    [Fact]
    public void Of_NameMadeOnlyOfSizeAndGender_ReturnsTheFullName()
    {
        var displayName = ProductDisplayName.Of("100ml Dama", 100, Gender.Women);

        displayName.ShouldBe("100ml Dama");
    }
}
