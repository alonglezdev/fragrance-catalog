namespace FragranceCatalog.Domain.Products;

/// <summary>
/// Olfactory family and notes the supplier writes as labeled lines at the end of a description, read out so the page
/// can show them on their own. Every field is empty when the description has none of them.
/// </summary>
/// <param name="Family">Olfactory family, such as "Floral frutal", or null when the description does not state it.</param>
/// <param name="TopNotes">Notes perceived first ("Notas de salida").</param>
/// <param name="HeartNotes">Notes of the body of the fragrance ("Notas de corazón").</param>
/// <param name="BaseNotes">Notes that last the longest ("Notas de fondo").</param>
/// <param name="Description">The description without the family, the notes and the "Detalles del producto:" heading.</param>
public sealed record FragranceNotes(
    string? Family,
    IReadOnlyList<string> TopNotes,
    IReadOnlyList<string> HeartNotes,
    IReadOnlyList<string> BaseNotes,
    string Description)
{
    /// <summary>Whether the description stated the family or any note.</summary>
    public bool HasAny => Family is not null || TopNotes.Count > 0 || HeartNotes.Count > 0 || BaseNotes.Count > 0;
}
