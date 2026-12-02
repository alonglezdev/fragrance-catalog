namespace FragranceCatalog.Application.Settings;

/// <summary>Shows the administrator the sync settings.</summary>
/// <param name="store">Settings data.</param>
public sealed class GetSyncSettings(ISettingsStore store)
{
    /// <summary>Reads the daily schedule and the limits every sync starts with.</summary>
    /// <param name="cancellationToken">Stops the read.</param>
    public async Task<SyncSettingsDto> ExecuteAsync(CancellationToken cancellationToken) =>
        SyncSettingsDto.From(await store.GetSyncSettingsAsync(cancellationToken));
}
