using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Domain.Tests.Products;

public sealed class ProductDisplayNameTests
{
    private const string UnrelatedBrandName = "Armaf";

    [Theory]
    [InlineData("Lattafa Asad Elixir EDP 100ml Caballero", 100, Gender.Men, "Lattafa Asad Elixir EDP")]
    [InlineData("Dolce & Gabbana Light Blue Summer Vibes EDT 100ml Dama", 100, Gender.Women, "Dolce & Gabbana Light Blue Summer Vibes EDT")]
    [InlineData("Hawas Private Dulce Extrait de Parfum 100ml Unisex", 100, Gender.Unisex, "Hawas Private Dulce Extrait de Parfum")]
    [InlineData("Fahrenheit 200ml EDT Caballero", 200, Gender.Men, "Fahrenheit EDT")]
    [InlineData("Nautica Voyage N-83 EDT 100ml Caballero", 100, Gender.Men, "Nautica Voyage N-83 EDT")]
    [InlineData("Burberry London EDT 100ml Caballero Tela", 100, Gender.Men, "Burberry London EDT Tela")]
    public void Of_SingleProductName_RemovesSizeAndGender(string name, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, UnrelatedBrandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_SizeForEachPiece_RemovesItWithEachUnitAndTidiesTheParentheses()
    {
        var displayName = ProductDisplayName.Of("Trio Hawas Private (Dulce, Luceo y Terra 100ml c/u)", UnrelatedBrandName, 100, Gender.Unisex);

        displayName.ShouldBe("Trio Hawas Private");
    }

    [Theory]
    [InlineData(
        "Million Gold Intense Estuche 3 Piezas Caballero EDP 100ml + Desodorante 150ml + Miniatura 10ml",
        100,
        Gender.Men,
        "Million Gold Intense EDP")]
    [InlineData(
        "L'Interdit Estuche 2 Piezas Dama EDP 80ml + Lapiz Labial",
        80,
        Gender.Women,
        "L'Interdit EDP")]
    [InlineData(
        "212 Heroes Navidad Estuche 3 Piezas Dama EDP 80ml + Locion Corporal 100ml + Miniatura 10ml",
        80,
        Gender.Women,
        "212 Heroes Navidad EDP")]
    public void Of_SetOfPieces_KeepsTheSetTitleAndTheConcentrationOfItsMainBottle(string name, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, UnrelatedBrandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_SameSetInTwoConcentrations_TellsThemApart()
    {
        var parfum = ProductDisplayName.Of("Million Gold Intense Estuche 3 Piezas Caballero Parfum 100ml + Desodorante 150ml + Miniatura 10ml", UnrelatedBrandName, 100, Gender.Men);
        var eauDeParfum = ProductDisplayName.Of("Million Gold Intense Estuche 3 Piezas Caballero EDP 100ml + Desodorante 150ml + Miniatura 10ml", UnrelatedBrandName, 100, Gender.Men);

        parfum.ShouldBe("Million Gold Intense Parfum");
        eauDeParfum.ShouldBe("Million Gold Intense EDP");
    }

    [Theory]
    [InlineData("360 / 360 Coral / 360 Purple Trio Estuche 3 Piezas Dama 360 Women 30ml EDT + 360 Coral 30ml EDP", "360 / 360 Coral / 360 Purple Trio")]
    [InlineData("Khamrah EDP Estuche 2 Piezas Dama EDP 100ml + Miniatura 10ml", "Khamrah EDP")]
    [InlineData("Coach Estuche 3 Piezas Dama Locion Corporal 100ml + Miniatura 10ml", "Coach")]
    public void Of_SetWithoutAConcentrationToAdd_KeepsOnlyItsTitle(string name, string expected)
    {
        var displayName = ProductDisplayName.Of(name, UnrelatedBrandName, 100, Gender.Women);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_LongestSetName_KeepsTheSetTitleAndOneConcentration()
    {
        const string name = "Bharara The Collection Miniatura Estuche 7 Piezas Caballero EDP 10ml King + EDP 10ml Double Bleu + EDP 10ml Bleu + EDP 10ml Don + EDP 10ml Niche Femme + EDP 10ml Niche + EDP 10ml Queen";

        var displayName = ProductDisplayName.Of(name, UnrelatedBrandName, 10, Gender.Men);

        displayName.ShouldBe("Bharara The Collection Miniatura EDP");
    }

    [Theory]
    [InlineData("Khamrah", null, Gender.Unspecified, "Khamrah")]
    [InlineData("Tous Baby EDC 100ml", 100, Gender.Unspecified, "Tous Baby EDC")]
    [InlineData("Tous Kids Boy EDT 100ml Niño", 100, Gender.Unspecified, "Tous Kids Boy EDT Niño")]
    public void Of_NameWithoutSizeOrGender_KeepsWhatItHas(string name, int? sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, UnrelatedBrandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_SizeDifferentFromTheProductSize_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("Asad EDP 100ml Caballero", UnrelatedBrandName, 50, Gender.Men);

        displayName.ShouldBe("Asad EDP 100ml");
    }

    [Fact]
    public void Of_GenderWordOfAnotherAudience_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("Asad EDP 100ml Dama", UnrelatedBrandName, 100, Gender.Men);

        displayName.ShouldBe("Asad EDP Dama");
    }

    [Fact]
    public void Of_GenderWordInsideAnotherWord_KeepsTheWord()
    {
        var displayName = ProductDisplayName.Of("Damasco Rose EDP 100ml MUJER", UnrelatedBrandName, 100, Gender.Women);

        displayName.ShouldBe("Damasco Rose EDP");
    }

    [Fact]
    public void Of_SeparatorLeftAtTheEnd_RemovesIt()
    {
        var displayName = ProductDisplayName.Of("Asad EDP -  100ml / Caballero", UnrelatedBrandName, 100, Gender.Men);

        displayName.ShouldBe("Asad EDP");
    }

    [Fact]
    public void Of_NameMadeOnlyOfSizeAndGender_ReturnsTheFullName()
    {
        var displayName = ProductDisplayName.Of("100ml Dama", UnrelatedBrandName, 100, Gender.Women);

        displayName.ShouldBe("100ml Dama");
    }

    [Theory]
    [InlineData("Libre by Yves Saint Laurent EDT 90ml Dama", "Yves Saint Laurent", 90, Gender.Women, "Libre EDT")]
    [InlineData("Amber Oud Dubai Night by Al Haramain Extrait de Parfum 100ml Caballero", "Al Haramain", 100, Gender.Men, "Amber Oud Dubai Night Extrait de Parfum")]
    [InlineData("Flower By Kenzo L' Absolue EDP 100ml Dama", "Kenzo", 100, Gender.Women, "Flower L' Absolue EDP")]
    [InlineData("Uomo by Salvatore Ferragamo EDT 100ml Caballero", "salvatore ferragamo", 100, Gender.Men, "Uomo EDT")]
    [InlineData("R.E.M by Ariana Grande EDP 100ml Dama", "Ariana Grande", 100, Gender.Women, "R.E.M EDP")]
    public void Of_BrandSuffixOfTheProductBrand_RemovesItIgnoringCase(string name, string brandName, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, brandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_BrandSuffixInsideASet_KeepsTheSetTitleAndItsConcentration()
    {
        const string name = "Can Can Estuche 4 Piezas Dama by Paris Hilton EDP 100ml + Locion Corporal 90ml + Gel de Baño 90ml + Miniatura 10ml";

        var displayName = ProductDisplayName.Of(name, "Paris Hilton", 100, Gender.Women);

        displayName.ShouldBe("Can Can EDP");
    }

    [Theory]
    [InlineData("Dolce by D&G EDP 75ml Dama", "Dolce & Gabbana", 75, Gender.Women, "Dolce by D&G EDP")]
    [InlineData("Si by Armani EDP 100ml Dama", "Giorgio Armani", 100, Gender.Women, "Si by Armani EDP")]
    [InlineData("Guess by Marciano EDP 100ml Dama", "Guess", 100, Gender.Women, "Guess by Marciano EDP")]
    [InlineData("Yvresse by Yves Saint Lauren EDT 80ml Dama", "Yves Saint Laurent", 80, Gender.Women, "Yvresse by Yves Saint Lauren EDT")]
    [InlineData("Libre L'Eau Nue Parfum de Peau by YSL 90ml Dama", "Yves Saint Laurent", 90, Gender.Women, "Libre L'Eau Nue Parfum de Peau by YSL")]
    public void Of_ByFollowedByAnotherName_KeepsIt(string name, string brandName, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, brandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_BrandOnlyAsTheStartOfALongerWord_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("Mod by Arianas EDP 100ml Dama", "Ariana", 100, Gender.Women);

        displayName.ShouldBe("Mod by Arianas EDP");
    }

    [Theory]
    [InlineData("Lattafa Asad Elixir EDP 100ml Caballero", "Lattafa", 100, Gender.Men, "Asad Elixir EDP")]
    [InlineData("Montblanc Legend Spirit EDT 200ml Caballero", "Montblanc", 200, Gender.Men, "Legend Spirit EDT")]
    [InlineData("Valentino Donna Born In Roma EDP 100ml Dama", "Valentino", 100, Gender.Women, "Donna Born In Roma EDP")]
    [InlineData("Narciso Rodriguez For Her EDT 100ml Dama", "Narciso Rodriguez", 100, Gender.Women, "For Her EDT")]
    [InlineData("Dolce & Gabbana Light Blue EDT 100ml Caballero", "Dolce & Gabbana", 100, Gender.Men, "Light Blue EDT")]
    [InlineData("CAROLINA HERRERA 212 VIP Men EDT 100ml Caballero", "Carolina Herrera", 100, Gender.Men, "212 VIP Men EDT")]
    [InlineData("Afnan Mystique Bouquet EDP 80ml Dama", " afnan ", 80, Gender.Women, "Mystique Bouquet EDP")]
    public void Of_NameStartingWithTheProductBrand_RemovesItIgnoringCase(string name, string brandName, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, brandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_BrandPrefixFollowedBySeparator_RemovesTheSeparatorToo()
    {
        var displayName = ProductDisplayName.Of("Lattafa - Khamrah EDP 100ml Unisex", "Lattafa", 100, Gender.Unisex);

        displayName.ShouldBe("Khamrah EDP");
    }

    [Fact]
    public void Of_BrandPrefixInsideASet_RemovesItFromTheSetTitle()
    {
        const string name = "Guess Seductive Estuche 4 Piezas Dama EDT 75ml + Locion Corporal 100ml + Cosmetiquera + Miniatura 15ml";

        var displayName = ProductDisplayName.Of(name, "Guess", 75, Gender.Women);

        displayName.ShouldBe("Seductive EDT");
    }

    [Fact]
    public void Of_SetWhoseTitleIsOnlyTheBrand_KeepsTheBrand()
    {
        var displayName = ProductDisplayName.Of("Ferrioni Estuche 4 Piezas Dama EDP 100ml + Locion Corporal 100ml + Shampoo Corporal 100ml + Miniatura 10ml", "Ferrioni", 100, Gender.Women);

        displayName.ShouldBe("Ferrioni EDP");
    }

    [Fact]
    public void Of_PerfumeWithTravelSize_RemovesTheTravelFromTheTitle()
    {
        var displayName = ProductDisplayName.Of("Stallion Blue + Travel 20ml EDP 100ml Caballero", "Emper", 100, Gender.Men);

        displayName.ShouldBe("Stallion Blue EDP");
    }

    [Fact]
    public void Of_NameMadeOnlyOfBrandSizeAndGender_ReturnsTheFullName()
    {
        var displayName = ProductDisplayName.Of("Lattafa 100ml Caballero", "Lattafa", 100, Gender.Men);

        displayName.ShouldBe("Lattafa 100ml Caballero");
    }

    [Fact]
    public void Of_NameStartingWithALongerWordThanTheBrand_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("Armafique Noir EDP 100ml Caballero", "Armaf", 100, Gender.Men);

        displayName.ShouldBe("Armafique Noir EDP");
    }

    [Fact]
    public void Of_NameStartingWithAnotherBrand_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("Lattafa Asad EDP 100ml Caballero", "Maison Alhambra", 100, Gender.Men);

        displayName.ShouldBe("Lattafa Asad EDP");
    }

    [Theory]
    [InlineData("Coach EDP 90ml Dama", "Coach", 90, Gender.Women, "Coach EDP")]
    [InlineData("Carlo Corinto EDT 400ml Caballero", "Carlo Corinto", 400, Gender.Men, "Carlo Corinto EDT")]
    [InlineData("Dolce & Gabbana EDP 100ml Dama", "Dolce & Gabbana", 100, Gender.Women, "Dolce & Gabbana EDP")]
    [InlineData("Tous EDT 90ml Dama", "tous", 90, Gender.Women, "Tous EDT")]
    [InlineData("Brand Eau de Parfum 100ml Dama", "Brand", 100, Gender.Women, "Brand Eau de Parfum")]
    [InlineData("Brand eau de toilette 100ml Caballero", "Brand", 100, Gender.Men, "Brand eau de toilette")]
    [InlineData("Brand Extrait de Parfum 100ml Unisex", "Brand", 100, Gender.Unisex, "Brand Extrait de Parfum")]
    [InlineData("Brand PARFUM INTENSE 100ml Dama", "Brand", 100, Gender.Women, "Brand PARFUM INTENSE")]
    [InlineData("Brand Cologne 100ml Caballero", "Brand", 100, Gender.Men, "Brand Cologne")]
    [InlineData("Brand EDP Intense 100ml Dama", "Brand", 100, Gender.Women, "Brand EDP Intense")]
    [InlineData("Brand Elixir 100ml Caballero", "Brand", 100, Gender.Men, "Brand Elixir")]
    public void Of_OnlyTheConcentrationAfterTheBrand_KeepsTheBrand(string name, string brandName, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, brandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Theory]
    [InlineData("Versace Bright Crystal Parfum 90ml Dama", "Versace", 90, Gender.Women, "Bright Crystal Parfum")]
    [InlineData("Jean Paul Gaultier Divine Elixir EDP 100ml Dama", "Jean Paul Gaultier", 100, Gender.Women, "Divine Elixir EDP")]
    [InlineData("Dolce & Gabbana Devotion Intense EDP 100ml Dama", "Dolce & Gabbana", 100, Gender.Women, "Devotion Intense EDP")]
    [InlineData("Coach Dreams Sunset EDP 90ml Dama", "Coach", 90, Gender.Women, "Dreams Sunset EDP")]
    public void Of_FragranceNameBesidesTheConcentration_RemovesTheBrand(string name, string brandName, int sizeMl, Gender gender, string expected)
    {
        var displayName = ProductDisplayName.Of(name, brandName, sizeMl, gender);

        displayName.ShouldBe(expected);
    }

    [Fact]
    public void Of_ConcentrationOnlyWithoutBrandPrefix_KeepsIt()
    {
        var displayName = ProductDisplayName.Of("EDT 100ml Caballero", "Azzaro", 100, Gender.Men);

        displayName.ShouldBe("EDT");
    }
}
