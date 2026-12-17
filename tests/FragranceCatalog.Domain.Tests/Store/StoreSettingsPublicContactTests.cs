using FragranceCatalog.Domain.Store;

namespace FragranceCatalog.Domain.Tests.Store;

public sealed class StoreSettingsPublicContactTests
{
    private const string ValidInstagram = "https://www.instagram.com/noreli";
    private const string ValidFacebook = "https://facebook.com/noreli";
    private const string ValidHours = "Lunes a sábado de 10 a 7";

    [Theory]
    [InlineData(null, null, null)]
    [InlineData("", " ", "")]
    [InlineData("https://instagram.com/noreli", "https://www.facebook.com/noreli", ValidHours)]
    [InlineData("HTTPS://WWW.INSTAGRAM.COM/noreli/", "https://facebook.com/profile.php?id=123", "a")]
    public void ValidatePublicContact_ValidOrBlankValues_ReturnsNoErrors(string? instagramUrl, string? facebookUrl, string? businessHours)
    {
        var errors = StoreSettings.ValidatePublicContact(instagramUrl, facebookUrl, businessHours);

        errors.ShouldBeEmpty();
    }

    [Theory]
    [InlineData("http://instagram.com/noreli")]
    [InlineData("instagram.com/noreli")]
    [InlineData("/noreli")]
    [InlineData("https://facebook.com/noreli")]
    [InlineData("https://m.instagram.com/noreli")]
    [InlineData("https://instagram.com.evil.example/noreli")]
    [InlineData("https://evilinstagram.com/noreli")]
    [InlineData("https://user@instagram.com/noreli")]
    [InlineData("javascript:alert(1)")]
    public void ValidatePublicContact_InvalidInstagramUrl_ReturnsItsCodeAndValue(string instagramUrl)
    {
        var errors = StoreSettings.ValidatePublicContact(instagramUrl, ValidFacebook, ValidHours);

        errors.ShouldBe([new StoreSettingsError(StoreSettingsErrorCode.InvalidInstagramUrl, instagramUrl)]);
    }

    [Theory]
    [InlineData("http://facebook.com/noreli")]
    [InlineData("https://fb.com/noreli")]
    [InlineData("https://instagram.com/noreli")]
    [InlineData("ftp://facebook.com/noreli")]
    public void ValidatePublicContact_InvalidFacebookUrl_ReturnsItsCodeAndValue(string facebookUrl)
    {
        var errors = StoreSettings.ValidatePublicContact(ValidInstagram, facebookUrl, ValidHours);

        errors.ShouldBe([new StoreSettingsError(StoreSettingsErrorCode.InvalidFacebookUrl, facebookUrl)]);
    }

    [Fact]
    public void ValidatePublicContact_UrlLongerThanTheLimit_ReturnsInvalidUrl()
    {
        var longUrl = "https://instagram.com/" + new string('a', StoreSettings.MaxSocialProfileUrlLength);

        var errors = StoreSettings.ValidatePublicContact(longUrl, null, null);

        errors.ShouldHaveSingleItem().Code.ShouldBe(StoreSettingsErrorCode.InvalidInstagramUrl);
    }

    [Fact]
    public void ValidatePublicContact_BusinessHoursAtTheLimitAfterTrimming_ReturnsNoErrors()
    {
        var hours = "  " + new string('a', StoreSettings.MaxBusinessHoursLength) + "  ";

        var errors = StoreSettings.ValidatePublicContact(null, null, hours);

        errors.ShouldBeEmpty();
    }

    [Fact]
    public void ValidatePublicContact_BusinessHoursTooLong_ReturnsItsCodeWithTheLength()
    {
        var hours = new string('a', StoreSettings.MaxBusinessHoursLength + 1);

        var errors = StoreSettings.ValidatePublicContact(null, null, hours);

        errors.ShouldBe([new StoreSettingsError(StoreSettingsErrorCode.BusinessHoursTooLong, "81")]);
    }

    [Fact]
    public void ValidatePublicContact_SeveralInvalidValues_ReturnsEveryErrorInFieldOrder()
    {
        var errors = StoreSettings.ValidatePublicContact("http://instagram.com/x", "https://fb.com/x", new string('a', StoreSettings.MaxBusinessHoursLength + 1));

        errors.Select(error => error.Code).ShouldBe(
        [
            StoreSettingsErrorCode.InvalidInstagramUrl,
            StoreSettingsErrorCode.InvalidFacebookUrl,
            StoreSettingsErrorCode.BusinessHoursTooLong,
        ]);
    }

    [Fact]
    public void UpdatePublicContact_ValidValues_StoresThemTrimmed()
    {
        var settings = StoreSettings.CreateDefault();

        settings.UpdatePublicContact($" {ValidInstagram} ", ValidFacebook, $" {ValidHours} ");

        settings.InstagramUrl.ShouldBe(ValidInstagram);
        settings.FacebookUrl.ShouldBe(ValidFacebook);
        settings.BusinessHours.ShouldBe(ValidHours);
    }

    [Fact]
    public void UpdatePublicContact_BlankValues_ClearsThemToNull()
    {
        var settings = StoreSettings.CreateDefault();
        settings.UpdatePublicContact(ValidInstagram, ValidFacebook, ValidHours);

        settings.UpdatePublicContact("", "  ", null);

        settings.InstagramUrl.ShouldBeNull();
        settings.FacebookUrl.ShouldBeNull();
        settings.BusinessHours.ShouldBeNull();
    }

    [Fact]
    public void UpdatePublicContact_InvalidValue_ThrowsAndKeepsThePreviousValues()
    {
        var settings = StoreSettings.CreateDefault();
        settings.UpdatePublicContact(ValidInstagram, null, null);

        Should.Throw<ArgumentException>(() => settings.UpdatePublicContact("http://instagram.com/x", null, null));

        settings.InstagramUrl.ShouldBe(ValidInstagram);
    }

    [Fact]
    public void CreateDefault_NewStore_HasNoPublicContact()
    {
        var settings = StoreSettings.CreateDefault();

        settings.InstagramUrl.ShouldBeNull();
        settings.FacebookUrl.ShouldBeNull();
        settings.BusinessHours.ShouldBeNull();
    }
}
