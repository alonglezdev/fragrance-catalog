using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Domain.Tests.Products;

public sealed class SlugTests
{
    [Theory]
    [InlineData("Hawas Private Dulce Extrait de Parfum 100ml Unisex", "hawas-private-dulce-extrait-de-parfum-100ml-unisex")]
    [InlineData("Señorita Café Crème", "senorita-cafe-creme")]
    [InlineData("  Lattafa -- Khamrah (Set)!  ", "lattafa-khamrah-set")]
    [InlineData("already-a-slug", "already-a-slug")]
    public void FromText_FreeText_ProducesLowercaseHyphenatedAscii(string text, string expected)
    {
        var slug = Slug.FromText(text);

        slug.Value.ShouldBe(expected);
    }

    [Fact]
    public void FromText_OnlySymbols_ThrowsArgumentException()
    {
        Should.Throw<ArgumentException>(() => Slug.FromText("¡¿?!"));
    }

    [Fact]
    public void FromText_SameText_ProducesEqualSlugs()
    {
        var first = Slug.FromText("Rasasi");

        var second = Slug.FromText("RASASI");

        second.ShouldBe(first);
    }

    [Fact]
    public void TryParse_TextInSlugForm_ReturnsTheSlug()
    {
        var isValid = Slug.TryParse("asad-edp-100ml", out var slug);

        isValid.ShouldBeTrue();
        slug.ShouldBe(Slug.FromText("Asad EDP 100ml"));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("Asad-EDP")]
    [InlineData("asad edp")]
    [InlineData("-asad-")]
    [InlineData("señorita")]
    [InlineData("!!!")]
    public void TryParse_TextNotInSlugForm_ReturnsFalse(string? text)
    {
        var isValid = Slug.TryParse(text, out var slug);

        isValid.ShouldBeFalse();
        slug.ShouldBeNull();
    }
}
