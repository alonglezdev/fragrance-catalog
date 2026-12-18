namespace FragranceCatalog.Application.Dashboard;

/// <summary>Perfumes that sell below their cost today: how many, and the ones that lose the most.</summary>
/// <param name="Count">Every perfume with a loss.</param>
/// <param name="Examples">The first ones, biggest loss first.</param>
public sealed record LossProductsDto(int Count, IReadOnlyList<LossProductDto> Examples);
