using FragranceCatalog.Application.Settings;
using FragranceCatalog.Domain.Store;
using FragranceCatalog.Domain.Sync;

namespace FragranceCatalog.Application.Tests.Settings;

public sealed class SettingsUseCaseTests
{

    private readonly FakeSettingsStore _store = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task GetSyncSettings_StoredSettings_ReturnsThem()
    {
        var settings = await new GetSyncSettings(_store).ExecuteAsync(Token);

        settings.FailureThresholdPercent.ShouldBe(SyncSettings.DefaultFailureThresholdPercent);
        settings.DailySyncTime.ShouldBe(SyncSettings.DefaultDailySyncTime);
    }

    [Fact]
    public async Task UpdateSyncSettings_ValidValues_SavesAndThenReschedules()
    {
        var useCase = new UpdateSyncSettings(_store, _store);

        var result = await useCase.ExecuteAsync(new SyncSettingsValues(false, new TimeOnly(23, 45), 50, 250, 120), Token);

        result.Value.IsDailySyncEnabled.ShouldBeFalse();
        _store.Sync.DailySyncTime.ShouldBe(new TimeOnly(23, 45));
        _store.ScheduledSettings.ShouldBe([_store.Sync]);
        _store.SaveCountWhenScheduled.ShouldBe(1);
    }

    [Fact]
    public async Task UpdateSyncSettings_SeveralInvalidValues_ReturnsAllCodesAndDoesNotReschedule()
    {
        var useCase = new UpdateSyncSettings(_store, _store);

        var result = await useCase.ExecuteAsync(new SyncSettingsValues(true, new TimeOnly(4, 0, 30), 101, 1000, 30), Token);

        result.Errors.Select(error => error.Code).ShouldBe(["DailySyncTimeNotWholeMinute", "FailureThresholdPercentOutOfRange"]);
        _store.Sync.FailureThresholdPercent.ShouldBe(SyncSettings.DefaultFailureThresholdPercent);
        _store.SaveCount.ShouldBe(0);
        _store.ScheduledSettings.ShouldBeEmpty();
    }

    [Fact]
    public async Task GetStoreSettings_StoredSettings_ReturnsThem()
    {
        var settings = await new GetStoreSettings(_store).ExecuteAsync(Token);

        settings.StoreName.ShouldBe(StoreSettings.DefaultStoreName);
    }

    [Fact]
    public async Task GetStoreSettings_MessageSavedWithEnglishPlaceholders_ReturnsTheCurrentOnes()
    {
        var settings = await new GetStoreSettings(_store).ExecuteAsync(Token);

        _store.Store.WhatsAppMessageTemplate.ShouldBe("Hola, me interesa el {product} ({price})");
        settings.WhatsAppMessageTemplate.ShouldBe("Hola, me interesa el {perfume} ({precio})");
    }

    [Fact]
    public async Task UpdateStoreSettings_FormattedNumber_SavesItNormalized()
    {
        var useCase = new UpdateStoreSettings(_store);

        var result = await useCase.ExecuteAsync(new StoreSettingsValues("  Mi Tienda ", "+52 (33) 1234-5678", "Quiero {product}"), Token);

        result.Value.StoreName.ShouldBe("Mi Tienda");
        result.Value.WhatsAppNumber.ShouldBe("523312345678");
        _store.Store.WhatsAppMessageTemplate.ShouldBe("Quiero {perfume}");
        _store.SaveCount.ShouldBe(1);
    }

    [Fact]
    public async Task UpdateStoreSettings_SeveralInvalidValues_ReturnsAllCodesAndTouchesNothing()
    {
        var useCase = new UpdateStoreSettings(_store);

        var result = await useCase.ExecuteAsync(new StoreSettingsValues("", "abc", "Hola {name}"), Token);

        result.Errors.Select(error => error.Code).ShouldBe(["StoreNameRequired", "InvalidWhatsAppNumber", "UnknownPlaceholder"]);
        result.Errors[2].Value.ShouldBe("{name}");
        _store.Store.StoreName.ShouldBe(StoreSettings.DefaultStoreName);
        _store.SaveCount.ShouldBe(0);
    }

    [Fact]
    public async Task UpdateStoreSettings_PublicContact_SavesTrimmedValuesAndBlankAsNull()
    {
        var useCase = new UpdateStoreSettings(_store);
        var values = new StoreSettingsValues("Noreli", "", "Quiero {product}", " https://instagram.com/noreli ", "  ", " Lunes a sábado de 10 a 7 ");

        var result = await useCase.ExecuteAsync(values, Token);

        result.Value.InstagramUrl.ShouldBe("https://instagram.com/noreli");
        result.Value.FacebookUrl.ShouldBeNull();
        result.Value.BusinessHours.ShouldBe("Lunes a sábado de 10 a 7");
        _store.SaveCount.ShouldBe(1);
    }

    [Fact]
    public async Task UpdateStoreSettings_InvalidPublicContact_ReturnsItsCodesAfterTheOthersAndTouchesNothing()
    {
        var useCase = new UpdateStoreSettings(_store);
        var values = new StoreSettingsValues("", "", "Hola", "http://instagram.com/noreli", "https://fb.com/noreli", new string('a', StoreSettings.MaxBusinessHoursLength + 1));

        var result = await useCase.ExecuteAsync(values, Token);

        result.Errors.Select(error => error.Code).ShouldBe(["StoreNameRequired", "InvalidInstagramUrl", "InvalidFacebookUrl", "BusinessHoursTooLong"]);
        _store.Store.InstagramUrl.ShouldBeNull();
        _store.SaveCount.ShouldBe(0);
    }
}
