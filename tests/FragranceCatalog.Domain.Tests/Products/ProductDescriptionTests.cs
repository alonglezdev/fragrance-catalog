using FragranceCatalog.Domain.Products;
using Shouldly;

namespace FragranceCatalog.Domain.Tests.Products;

public sealed class ProductDescriptionTests
{
    private static readonly GiftSet SingleItem = GiftSet.None("Club de Nuit Intense Man EDT 105ml Caballero");

    private static GiftSet SetOf(string name, string brandName) => ProductGiftSet.Of(name, brandName);

    [Fact]
    public void Of_ItemsJoinedWithBullets_PutsEachItemOnItsOwnLine()
    {
        const string description = "Una fragancia oriental.\nDetalles:• Estilo: Elegante• Ocasión: Noche";

        var result = ProductDescription.Of(description, SingleItem);

        result.ShouldBe("Una fragancia oriental.\nDetalles:\nEstilo: Elegante\nOcasión: Noche");
    }

    [Fact]
    public void Of_SingleItem_KeepsItsPresentationAndWhatItIncludes()
    {
        const string description = "Este perfume incluye notas de vainilla.\nPresentación: Eau de Toilette (EDT) de 100 ml";

        var result = ProductDescription.Of(description, SingleItem);

        result.ShouldBe(description);
    }

    [Fact]
    public void Of_DescriptionCutByTheSupplier_StaysCut()
    {
        const string description = "Las notas de fondo, compuestas por maderas, almizcle y acordes cálidos, añaden profundidad y carácter, dejando una estela";

        var result = ProductDescription.Of(description, SingleItem);

        result.ShouldBe(description);
    }

    [Fact]
    public void Of_GiftSet_LeavesOutTheIncludedAndPresentationLines()
    {
        var set = SetOf("212 Heroes Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 100ml + Miniatura 10ml", "Carolina Herrera");
        const string description = "Es un set femenino, moderno y vibrante.\nEs una excelente opción para regalar.\nEstilo: Fresco, juvenil, femenino y vibrante• Incluye: EDP 80ml + Loción Corporal 100ml + Miniatura 10ml• Presentación: Estuche de 3 piezas";

        var result = ProductDescription.Of(description, set);

        result.ShouldBe("Es un set femenino, moderno y vibrante.\nEs una excelente opción para regalar.\nEstilo: Fresco, juvenil, femenino y vibrante");
    }

    [Fact]
    public void Of_GiftSetWithAContentsList_LeavesOutTheHeadingAndEachPiece()
    {
        var set = SetOf("Scandal Estuche 3 Piezas Caballero EDT 100ml + Gel de Baño 75ml + Miniatura 10ml", "Jean Paul Gaultier");
        const string description = "Este estuche exclusivo de 3 piezas es perfecto para quienes desean una experiencia olfativa completa.​\nContenido del estuche:\n\n\nEau de Toilette 100ml\n\n\nGel de Ducha 75ml\n\n\nMiniatura Eau de Toilette 10ml";

        var result = ProductDescription.Of(description, set);

        result.ShouldBe("Este estuche exclusivo de 3 piezas es perfecto para quienes desean una experiencia olfativa completa.");
    }

    [Fact]
    public void Of_GiftSetWithAPieceCutByTheSupplier_LeavesOutThePiece()
    {
        var set = SetOf("Scandal Metal Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 75ml + Miniatura 10ml", "Jean Paul Gaultier");
        const string description = "Una fragancia floral.\nIncluye:\nEau de Parfum 80ml\nLoción...";

        var result = ProductDescription.Of(description, set);

        result.ShouldBe("Una fragancia floral.");
    }

    [Theory]
    [InlineData(
        "Este estuche de tres piezas es una excelente opción para regalar o disfrutar de tu fragancia favorita. Incluye Versace Eros Energy Eau de Parfum de 100 ml, gel de baño de 150 ml y una miniatura con figura de 5 ml, ideal para llevar contigo.",
        "Este estuche de tres piezas es una excelente opción para regalar o disfrutar de tu fragancia favorita.")]
    [InlineData(
        "Este set incluye un travel spray de 20 ml, perfecto para llevar contigo y retocar tu aroma en cualquier momento del día. Stallion Blue es ideal para oficina, actividades diarias o climas cálidos, siendo una opción práctica y elegante.",
        "Stallion Blue es ideal para oficina, actividades diarias o climas cálidos, siendo una opción práctica y elegante.")]
    [InlineData(
        "La presentación incluye Eau de Parfum de 100 ml y un práctico atomizador de viaje de 20 ml, ideal para llevar tu fragancia contigo y refrescarla durante el día.",
        "")]
    public void Of_GiftSet_LeavesOutTheSentencesThatTellWhatItIncludes(string paragraph, string expected)
    {
        var set = SetOf("Stallion Blue + Travel 20ml EDP 100ml Caballero", "Emper");

        var result = ProductDescription.Of(paragraph, set);

        result.ShouldBe(expected);
    }

    [Fact]
    public void Of_GiftSetDescribedOnlyByItsPieces_IsLeftEmpty()
    {
        var set = SetOf("Phantom Parfum Estuche 3 Piezas Caballero Parfum 100ml + Desodorante 150ml + Miniatura 10ml", "Paco Rabanne");

        var result = ProductDescription.Of("Agua de Perfume 100ml + Desodorante 150ml + mini 10ml", set);

        result.ShouldBeEmpty();
    }
}
