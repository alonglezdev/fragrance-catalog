using FragranceCatalog.Application.Common;
using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

/// <summary>
/// Saves the settings and the table of ranges in one transaction. If either one is invalid, neither is saved, and the
/// errors of both are reported together.
/// </summary>
/// <param name="store">Pricing data.</param>
/// <param name="reader">Reads the table in use after saving.</param>
public sealed class UpdateGeneralPricing(IPricingStore store, IPricingReader reader)
{
    /// <summary>Validates the whole change and saves it only if it has no errors.</summary>
    /// <param name="change">Settings and, optionally, the new table of ranges.</param>
    /// <param name="cancellationToken">Stops the operation.</param>
    public async Task<Result<GeneralPricingDto>> ExecuteAsync(GeneralPricingChange change, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(change);
        ArgumentNullException.ThrowIfNull(change.Settings);

        var errors = FindErrors(change);
        if (errors.Count > 0)
        {
            return Result.Failure<GeneralPricingDto>(errors);
        }

        var settings = await store.GetSettingsForUpdateAsync(cancellationToken);
        change.Settings.ApplyTo(settings);
        if (change.Ranges is { } ranges)
        {
            await store.StageRangeReplacementAsync(PriceRangeTable.From(ranges), cancellationToken);
        }

        await store.SaveChangesAsync(cancellationToken);
        var saved = await reader.GetConfigurationAsync(cancellationToken);
        return Result.Success(new GeneralPricingDto(PricingSettingsDto.From(saved.Settings), saved.Ranges.Select(PriceRangeDto.From).ToList()));
    }

    private static List<Error> FindErrors(GeneralPricingChange change)
    {
        var errors = PricingErrors.From(change.Settings.Validate()).ToList();
        if (change.Ranges is { } ranges)
        {
            errors.AddRange(PricingErrors.From(PriceRangeValidator.ValidateDefinitions(ranges)));
        }

        return errors;
    }
}
