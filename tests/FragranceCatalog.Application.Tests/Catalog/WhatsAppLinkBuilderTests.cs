using FragranceCatalog.Application.Catalog;
using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Application.Tests.Catalog;

public sealed class WhatsAppLinkBuilderTests
{
    private const string Number = "523312345678";
    private const string UrlPrefix = $"https://wa.me/{Number}?text=";

    private static readonly WhatsAppProduct _product = new("Rasasi", "Hawas Private Dulce 100ml Unisex", 100);

    [Fact]
    public void Build_NoNumber_ReturnsNull()
    {
        var link = WhatsAppLinkBuilder.Build(StoreSettings.CreateDefault(), _product, 1390m);

        link.ShouldBeNull();
    }

    [Fact]
    public void Build_DefaultTemplate_MatchesSpecFormat()
    {
        var settings = SettingsWith(StoreSettings.DefaultMessageTemplate);

        var link = WhatsAppLinkBuilder.Build(settings, _product, 1390m);

        link.ShouldBe($"{UrlPrefix}Hola%2C%20me%20interesa%20el%20Rasasi%20Hawas%20Private%20Dulce%20100ml%20Unisex%20%28%241%2C390%29");
    }

    [Theory]
    [InlineData("{perfume}", "Rasasi Hawas Private Dulce 100ml Unisex")]
    [InlineData("{marca}", "Rasasi")]
    [InlineData("{tamaño}", "100ml")]
    [InlineData("{precio}", "$1,390")]
    [InlineData("{product}", "Rasasi Hawas Private Dulce 100ml Unisex")]
    [InlineData("{brand}", "Rasasi")]
    [InlineData("{size}", "100ml")]
    [InlineData("{price}", "$1,390")]
    public void Build_EachPlaceholder_IsReplaced(string template, string expectedMessage)
    {
        var link = WhatsAppLinkBuilder.Build(SettingsWith(template), _product, 1390m);

        MessageOf(link).ShouldBe(expectedMessage);
    }

    [Fact]
    public void Build_MessageSavedWithEnglishPlaceholders_StillFillsThem()
    {
        var saved = StoreSettings.CreateDefault();
        saved.Update(StoreSettings.DefaultStoreName, "523312345678", "Hola");
        typeof(StoreSettings).GetProperty(nameof(StoreSettings.WhatsAppMessageTemplate))!.SetValue(saved, "Quiero {product} en {price}");

        var link = WhatsAppLinkBuilder.Build(saved, _product, 1390m);

        MessageOf(link).ShouldBe("Quiero Rasasi Hawas Private Dulce 100ml Unisex en $1,390");
    }

    [Fact]
    public void Build_ProductWithoutSize_ReplacesSizeWithNothing()
    {
        var link = WhatsAppLinkBuilder.Build(SettingsWith("[{size}]"), _product with { SizeMl = null }, 1390m);

        MessageOf(link).ShouldBe("[]");
    }

    [Fact]
    public void Build_NameAlreadyStartsWithBrand_DoesNotRepeatIt()
    {
        var product = new WhatsAppProduct("Lattafa", "Lattafa Asad Elixir EDP 100ml Caballero", 100);

        var link = WhatsAppLinkBuilder.Build(SettingsWith("{product}"), product, 725m);

        MessageOf(link).ShouldBe("Lattafa Asad Elixir EDP 100ml Caballero");
    }

    [Fact]
    public void Build_BrandOnlyPrefixOfFirstWord_StillAddsBrand()
    {
        var product = new WhatsAppProduct("Dior", "Diorama Parfum", 50);

        var link = WhatsAppLinkBuilder.Build(SettingsWith("{product}"), product, 725m);

        MessageOf(link).ShouldBe("Dior Diorama Parfum");
    }

    [Theory]
    [InlineData("1390", "$1,390")]
    [InlineData("1390.00", "$1,390")]
    [InlineData("1197.90", "$1,197.90")]
    [InlineData("1197.5", "$1,197.50")]
    [InlineData("975", "$975")]
    [InlineData("12345678", "$12,345,678")]
    public void Build_Price_UsesMexicanFormatWithoutEmptyCents(string price, string expected)
    {
        var amount = decimal.Parse(price, System.Globalization.CultureInfo.InvariantCulture);

        var link = WhatsAppLinkBuilder.Build(SettingsWith("{price}"), _product, amount);

        MessageOf(link).ShouldBe(expected);
    }

    [Fact]
    public void Build_AccentsAndSpecialCharacters_AreEncodedInTheUrl()
    {
        var product = new WhatsAppProduct("Dolce & Gabbana", "Señorita Crème #1?", null);

        var link = WhatsAppLinkBuilder.Build(SettingsWith("¿Tienen {product}?"), product, 1000m);

        link.ShouldBe($"{UrlPrefix}%C2%BFTienen%20Dolce%20%26%20Gabbana%20Se%C3%B1orita%20Cr%C3%A8me%20%231%3F%3F");
        MessageOf(link).ShouldBe("¿Tienen Dolce & Gabbana Señorita Crème #1??");
    }

    [Fact]
    public void Build_ProductNameContainsPlaceholder_IsNotReplacedAgain()
    {
        var product = new WhatsAppProduct("Marca", "Nombre {price}", null);

        var link = WhatsAppLinkBuilder.Build(SettingsWith("{product} {price}"), product, 1000m);

        MessageOf(link).ShouldBe("Marca Nombre {price} $1,000");
    }

    [Fact]
    public void BuildStoreChat_NoNumber_ReturnsNull()
    {
        var link = WhatsAppLinkBuilder.BuildStoreChat(StoreSettings.CreateDefault());

        link.ShouldBeNull();
    }

    [Fact]
    public void BuildStoreChat_WithNumber_OpensTheChatWithoutMessage()
    {
        var link = WhatsAppLinkBuilder.BuildStoreChat(SettingsWith(StoreSettings.DefaultMessageTemplate));

        link.ShouldBe($"https://wa.me/{Number}");
    }

    private static StoreSettings SettingsWith(string template)
    {
        var settings = StoreSettings.CreateDefault();
        settings.Update("Noreli", Number, template);
        return settings;
    }

    private static string MessageOf(string? link)
    {
        link.ShouldNotBeNull();
        link.ShouldStartWith(UrlPrefix);
        return Uri.UnescapeDataString(link[UrlPrefix.Length..]);
    }
}
