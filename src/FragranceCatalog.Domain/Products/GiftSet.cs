namespace FragranceCatalog.Domain.Products;

/// <summary>
/// What a product name says about it being a gift set: several pieces sold together, such as a perfume with a body
/// lotion and a miniature. A set's single size describes only one of its pieces, so it is shown by its pieces instead.
/// </summary>
/// <param name="IsGiftSet">Whether the name describes several pieces sold together.</param>
/// <param name="Title">Name of the set without its list of pieces ("212 Heroes Estuche 3 Piezas"); the full name when it is not a set.</param>
/// <param name="PieceCount">Number of pieces the set holds, or null when it is not a set.</param>
/// <param name="Pieces">Each piece as the name states it ("EDP 80ml", "Locion Corporal 100ml"); empty when it is not a set.</param>
public sealed record GiftSet(bool IsGiftSet, string Title, int? PieceCount, IReadOnlyList<string> Pieces)
{
    /// <summary>A product that is a single item, keeping its full name as the title.</summary>
    /// <param name="name">Full product name.</param>
    public static GiftSet None(string name) => new(false, name, null, []);
}
