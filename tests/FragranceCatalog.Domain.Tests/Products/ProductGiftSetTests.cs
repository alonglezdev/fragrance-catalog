using FragranceCatalog.Domain.Products;
using Shouldly;

namespace FragranceCatalog.Domain.Tests.Products;

public sealed class ProductGiftSetTests
{
    [Fact]
    public void Of_SetWithPieceCount_ReturnsTitleCountAndPiecesWithoutTheGender()
    {
        var set = ProductGiftSet.Of("212 Heroes Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 100ml + Miniatura 10ml", "Carolina Herrera");

        set.IsGiftSet.ShouldBeTrue();
        set.Title.ShouldBe("212 Heroes Estuche 3 Piezas");
        set.PieceCount.ShouldBe(3);
        set.Pieces.ShouldBe(["EDP 80ml", "Locion Corporal 100ml", "Miniatura 10ml"]);
    }

    [Fact]
    public void Of_ChristmasSet_KeepsChristmasInTheTitle()
    {
        var set = ProductGiftSet.Of("Bad Boy cobalt Absolute Navidad Estuche 3 Piezas Caballero EDP 100ml + Gel de Baño (Cobalt) 100ml + Miniatura Tubo 10ml", "Carolina Herrera");

        set.Title.ShouldBe("Bad Boy cobalt Absolute Navidad Estuche 3 Piezas");
        set.Pieces.ShouldBe(["EDP 100ml", "Gel de Baño (Cobalt) 100ml", "Miniatura Tubo 10ml"]);
    }

    [Fact]
    public void Of_GenderAtTheEndOfTheLastPiece_RemovesIt()
    {
        var set = ProductGiftSet.Of("Lattafa Yara & Yara Candy Estuche 2 Piezas EDP 100ml + EDP 100ml Dama", "Lattafa");

        set.Title.ShouldBe("Lattafa Yara & Yara Candy Estuche 2 Piezas");
        set.PieceCount.ShouldBe(2);
        set.Pieces.ShouldBe(["EDP 100ml", "EDP 100ml"]);
    }

    [Fact]
    public void Of_BrandSuffixInTheFirstPiece_RemovesIt()
    {
        var set = ProductGiftSet.Of("Can Can Estuche 4 Piezas Dama by Paris Hilton EDP 100ml + Locion Corporal 90ml + Gel de Baño 90ml + Miniatura 10ml", "Paris Hilton");

        set.Pieces.ShouldBe(["EDP 100ml", "Locion Corporal 90ml", "Gel de Baño 90ml", "Miniatura 10ml"]);
    }

    [Fact]
    public void Of_SizeWrittenAgainstItsWord_SeparatesThem()
    {
        var set = ProductGiftSet.Of("Curve Estuche 4 Piezas Caballero EDC 125ml + Balsamo para Afeitado 100ml + Gel de Baño 75ml + Miniatura7.5ml", "Liz Claiborne");

        set.Pieces[^1].ShouldBe("Miniatura 7.5ml");
    }

    [Fact]
    public void Of_PiecesWithoutSize_KeepsThemAsWritten()
    {
        var set = ProductGiftSet.Of("Lattafa Pride Art of Universe Estuche 4 Piezas Unisex EDP 100ml + Miniaura 20ml + Body Spray 200ml + Atomizador recargable", "Lattafa");

        set.PieceCount.ShouldBe(4);
        set.Pieces.ShouldBe(["EDP 100ml", "Miniaura 20ml", "Body Spray 200ml", "Atomizador recargable"]);
    }

    [Fact]
    public void Of_SetOfSeveralPerfumes_ListsEachOne()
    {
        var set = ProductGiftSet.Of("Bharara The Collection Miniatura Estuche 7 Piezas Caballero EDP 10ml King + EDP 10ml Double Bleu + EDP 10ml Bleu + EDP 10ml Don + EDP 10ml Niche Femme + EDP 10ml Niche + EDP 10ml Queen", "Bharara");

        set.Title.ShouldBe("Bharara The Collection Miniatura Estuche 7 Piezas");
        set.PieceCount.ShouldBe(7);
        set.Pieces.Count.ShouldBe(7);
        set.Pieces[4].ShouldBe("EDP 10ml Niche Femme");
    }

    [Theory]
    [InlineData("Stallion Blue + Travel 20ml EDP 100ml Caballero", "Stallion Blue + Travel", new[] { "EDP 100ml", "Travel 20ml" })]
    [InlineData("Tommy Impact + Travel EDT 100ml Caballero", "Tommy Impact + Travel", new[] { "EDT 100ml", "Travel" })]
    [InlineData("Tommy Impact Spark 100ml + Travel 4ml Caballero", "Tommy Impact Spark + Travel", new[] { "100ml", "Travel 4ml" })]
    public void Of_PerfumeWithTravelSize_IsASetOfTwoPieces(string name, string expectedTitle, string[] expectedPieces)
    {
        var set = ProductGiftSet.Of(name, "Emper");

        set.IsGiftSet.ShouldBeTrue();
        set.Title.ShouldBe(expectedTitle);
        set.PieceCount.ShouldBe(2);
        set.Pieces.ShouldBe(expectedPieces);
    }

    [Fact]
    public void Of_TrioOfOneSizeEach_GivesEachPerfumeItsSize()
    {
        var set = ProductGiftSet.Of("Trio Hawas Private (Dulce, Luceo y Terra 100ml c/u)", "Rasasi");

        set.Title.ShouldBe("Trio Hawas Private");
        set.PieceCount.ShouldBe(3);
        set.Pieces.ShouldBe(["Dulce 100ml", "Luceo 100ml", "Terra 100ml"]);
    }

    [Theory]
    [InlineData("Lattafa Yara EDP 100ml Dama")]
    [InlineData("Gold Rush by Paris Hilton EDT 100ml Caballero")]
    [InlineData("Can Can Burlesque BODY 236ml Dama")]
    [InlineData("Dolce & Gabbana Light Blue EDT 125ml Caballero")]
    public void Of_SingleItem_IsNotASet(string name)
    {
        var set = ProductGiftSet.Of(name, "Lattafa");

        set.IsGiftSet.ShouldBeFalse();
        set.Title.ShouldBe(name);
        set.PieceCount.ShouldBeNull();
        set.Pieces.ShouldBeEmpty();
    }
}
