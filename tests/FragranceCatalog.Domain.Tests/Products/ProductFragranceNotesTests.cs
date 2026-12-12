using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Domain.Tests.Products;

public sealed class ProductFragranceNotesTests
{
    private const string HeroesStory =
        "Es una fragancia femenina que celebra la juventud sin límites. Pertenece a la familia olfativa Floral Frutal.\n" +
        "Se abre con notas vibrantes de frambuesa y mandarina. Finalmente, las notas de fondo de cedro y sándalo brindan una base cálida.";

    [Fact]
    public void Of_OneFieldPerLine_ReadsFamilyAndNotesAndKeepsTheRest()
    {
        var description = HeroesStory + "\nDetalles del producto:\n\n" +
            "Familia olfativa: Floral Frutal\n" +
            "Notas de salida: Frambuesa, mandarina\n" +
            "Notas de corazón: Jazmín, flor de azahar del naranjo\n" +
            "Notas de fondo: Cedro, sándalo\n" +
            "Presentación: 80 ml Eau de Parfum (EDP)";

        var notes = ProductFragranceNotes.Of(description);

        notes.Family.ShouldBe("Floral Frutal");
        notes.TopNotes.ShouldBe(["Frambuesa", "Mandarina"]);
        notes.HeartNotes.ShouldBe(["Jazmín", "Flor de azahar del naranjo"]);
        notes.BaseNotes.ShouldBe(["Cedro", "Sándalo"]);
        notes.Description.ShouldBe(HeroesStory + "\nPresentación: 80 ml Eau de Parfum (EDP)");
    }

    [Fact]
    public void Of_FieldsJoinedWithBullets_ReadsEachOneAndKeepsTheOtherBullets()
    {
        const string description =
            "Es un estuche de fragancias femeninas.\n" +
            "Detalles del producto:\n" +
            "• Familia olfativa: Floral frutal• Notas de salida: Notas frutales, cítricos, acordes frescos• Notas de corazón: Flores delicadas, acordes aromáticos" +
            "• Notas de fondo: Almizcle, maderas, acordes dulces• Presentación: 360 Women EDT 30ml + 360...";

        var notes = ProductFragranceNotes.Of(description);

        notes.Family.ShouldBe("Floral frutal");
        notes.TopNotes.ShouldBe(["Notas frutales", "Cítricos", "Acordes frescos"]);
        notes.HeartNotes.ShouldBe(["Flores delicadas", "Acordes aromáticos"]);
        notes.BaseNotes.ShouldBe(["Almizcle", "Maderas", "Acordes dulces"]);
        notes.Description.ShouldBe("Es un estuche de fragancias femeninas.\nPresentación: 360 Women EDT 30ml + 360...");
    }

    [Fact]
    public void Of_SingularLabelsWithOtherFields_ReadsThemAndKeepsTheBrandLine()
    {
        const string description =
            "Es una fragancia femenina que celebra la luminosidad.\nDetalles del producto:\n\nMarca: Jean Paul Gaultier\n" +
            "Familia olfativa: Floral Exquisita Marina\nNota de salida: Acorde salado\nNota de corazón: Lirio\nNota de fondo: Merengue\n" +
            "Presentación: 100 ml Eau de Parfum (EDP)";

        var notes = ProductFragranceNotes.Of(description);

        notes.Family.ShouldBe("Floral Exquisita Marina");
        notes.TopNotes.ShouldBe(["Acorde salado"]);
        notes.HeartNotes.ShouldBe(["Lirio"]);
        notes.BaseNotes.ShouldBe(["Merengue"]);
        notes.Description.ShouldBe(
            "Es una fragancia femenina que celebra la luminosidad.\nMarca: Jean Paul Gaultier\nPresentación: 100 ml Eau de Parfum (EDP)");
    }

    [Fact]
    public void Of_BareLayersUnderAHeadingWithExplanations_KeepsOnlyTheNotes()
    {
        const string description =
            "Es una fragancia femenina moderna. Pertenece a la familia olfativa ámbar frutal.\nNotas olfativas principales:\n\n\n" +
            "Salida: Mezcla de frutos rojos tipo smoothie (fresa, arándano) \n\n\n" +
            "Corazón: Flor de cerezo japonés, que aporta feminidad y sofisticación \n\n\n" +
            "Fondo: Almizcle suave, aportando calidez y suavidad a la estela <";

        var notes = ProductFragranceNotes.Of(description);

        notes.Family.ShouldBeNull();
        notes.TopNotes.ShouldBe(["Mezcla de frutos rojos tipo smoothie (fresa, arándano)"]);
        notes.HeartNotes.ShouldBe(["Flor de cerezo japonés"]);
        notes.BaseNotes.ShouldBe(["Almizcle suave"]);
        notes.Description.ShouldBe("Es una fragancia femenina moderna. Pertenece a la familia olfativa ámbar frutal.");
    }

    [Fact]
    public void Of_SeveralLayersInOneLineOfProse_CutsEachAtTheVerb()
    {
        const string description =
            "Es una fragancia fresca y tropical.\n" +
            "Notas de salida: Mango, coco y maracuyá (fruta de la pasión) ofrecen una apertura vibrante. " +
            "Notas de corazón: Jazmín, heliotropo y flor de azahar del naranjo aportan un toque floral. " +
            "Notas de fondo: Vainilla, cachemira y almizcle crean una base suave.";

        var notes = ProductFragranceNotes.Of(description);

        notes.TopNotes.ShouldBe(["Mango", "Coco", "Maracuyá (fruta de la pasión)"]);
        notes.HeartNotes.ShouldBe(["Jazmín", "Heliotropo", "Flor de azahar del naranjo"]);
        notes.BaseNotes.ShouldBe(["Vainilla", "Cachemira", "Almizcle"]);
        notes.Description.ShouldBe("Es una fragancia fresca y tropical.");
    }

    [Theory]
    [InlineData("Notas de fondo: Cedro, vainilla,...", new[] { "Cedro", "Vainilla" })]
    [InlineData("Notas de corazón: Acordes florales suaves, notas...", new[] { "Acordes florales suaves" })]
    [InlineData("Notas de corazón: Absoluto de narciso de Francia, esencia de vetiver de...", new[] { "Absoluto de narciso de Francia" })]
    [InlineData("NOTAS DE CORAZON: Lavanda, salvia y geranio", new[] { "Lavanda", "Salvia", "Geranio" })]
    [InlineData("Notas de corazón: Jazmín Sambac, lirio del valle y Rosa de Bulgaria — un bouquet floral blanco", new[] { "Jazmín Sambac", "Lirio del valle", "Rosa de Bulgaria" })]
    public void Of_TruncatedOrUnusualHeartOrBase_KeepsOnlyTheWholeNotes(string field, string[] expected)
    {
        var notes = ProductFragranceNotes.Of($"Descripción.\n{field}");

        notes.HeartNotes.Concat(notes.BaseNotes).ShouldBe(expected);
    }

    [Theory]
    [InlineData("Notas de corazón: Acorde de pistache salado y cremoso", new[] { "Acorde de pistache salado y cremoso" })]
    [InlineData("Notas de corazón: Toronja y absenta", new[] { "Toronja y absenta" })]
    [InlineData("Notas de corazón: Notas frescas y chispeantes", new[] { "Notas frescas y chispeantes" })]
    public void Of_AndWithoutCommas_KeepsOneNote(string field, string[] expected)
    {
        var notes = ProductFragranceNotes.Of($"Descripción.\n{field}");

        notes.HeartNotes.ShouldBe(expected);
    }

    [Fact]
    public void Of_AndInsideAnEarlierNoteOfAList_SplitsOnlyTheLastPart()
    {
        var notes = ProductFragranceNotes.Of("Notas de fondo: Maderas ambaradas y cálidas, vainilla y haba tonka");

        notes.BaseNotes.ShouldBe(["Maderas ambaradas y cálidas", "Vainilla", "Haba tonka"]);
    }

    [Fact]
    public void Of_GerundAfterTheNotes_CutsTheExplanation()
    {
        var notes = ProductFragranceNotes.Of("Notas de fondo: Pachulí, vetiver y ámbar gris, entregando una base cálida, amaderada y con buena duración.");

        notes.BaseNotes.ShouldBe(["Pachulí", "Vetiver", "Ámbar gris"]);
    }

    [Fact]
    public void Of_LabelCutBeforeAnyNote_RemovesItWithoutNotes()
    {
        const string description = "Descripción.\nFamilia olfativa: Aromática\nNotas de corazón:...\nNotas de...";

        var notes = ProductFragranceNotes.Of(description);

        notes.Family.ShouldBe("Aromática");
        notes.HeartNotes.ShouldBeEmpty();
        notes.Description.ShouldBe("Descripción.");
    }

    [Fact]
    public void Of_NotesOnlyInProse_LeavesEverythingAsItWas()
    {
        const string description = "Detalles del producto:\nLas notas de fondo de cedro y sándalo brindan una base cálida.\nPresentación: 100 ml";

        var notes = ProductFragranceNotes.Of(description);

        notes.HasAny.ShouldBeFalse();
        notes.Family.ShouldBeNull();
        notes.TopNotes.ShouldBeEmpty();
        notes.Description.ShouldBe(description);
    }

    [Fact]
    public void Of_EmptyDescription_ReturnsEmptyNotes()
    {
        var notes = ProductFragranceNotes.Of(string.Empty);

        notes.HasAny.ShouldBeFalse();
        notes.Description.ShouldBeEmpty();
    }

    [Theory]
    [InlineData("Floral Frutal", "floral-frutal")]
    [InlineData("Floral frutal.", "FLORAL FRUTAL")]
    [InlineData("Ámbar Floral", "ambar floral")]
    [InlineData("Ambarado–Amaderado", "ambarado amaderado")]
    public void FamilyKeyOf_SameFamilyWrittenDifferently_ReturnsTheSameKey(string family, string otherWriting)
    {
        ProductFragranceNotes.FamilyKeyOf(family).ShouldBe(ProductFragranceNotes.FamilyKeyOf(otherWriting));
    }

    [Fact]
    public void FamilyKeyOf_DifferentFamilies_ReturnsDifferentKeys()
    {
        ProductFragranceNotes.FamilyKeyOf("Floral frutal").ShouldNotBe(ProductFragranceNotes.FamilyKeyOf("Floral afrutada"));
    }

    [Fact]
    public void FamilyKeyOf_NoFamily_ReturnsNull()
    {
        ProductFragranceNotes.FamilyKeyOf(null).ShouldBeNull();
    }
}
