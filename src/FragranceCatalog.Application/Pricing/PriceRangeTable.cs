using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Application.Pricing;

internal static class PriceRangeTable
{
    public static List<PriceRange> From(IEnumerable<PriceRangeDefinition> definitions) =>
        definitions
            .OrderBy(range => range.MinCost)
            .Select(range => PriceRange.Create(range.MinCost, range.MaxCost, range.Action, range.Value))
            .ToList();
}
